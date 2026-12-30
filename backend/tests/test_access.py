"""Tests for the free question limit and users' own API keys.

Uses the real database but never calls an AI provider. Run with: python -m unittest discover tests
"""

import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import delete

from app.api import trials, user_keys
from app.api.main import app
from app.api.database import Base, SessionLocal, engine
from app.api.models import FreeQuestionUsage
from app.rag.llm import default_llm


# An address reserved for documentation, so it never belongs to a real visitor.
VISITOR = "203.0.113.7"
SECRET = "sk-secret-value"
KEY_REQUEST = {"provider": "openrouter", "model": "some/model", "api_key": SECRET}
ANSWER = {"answer": "Hi", "sources": []}


class ProviderError(Exception):
    """A stand-in for a provider's error, with the key in its message."""

    def __init__(self, status_code):
        super().__init__(f"Bad key {SECRET}")
        self.status_code = status_code


class AccessTests(unittest.TestCase):
    def setUp(self):
        Base.metadata.create_all(engine)
        self.clear_usage()
        self.addCleanup(self.clear_usage)
        self.addCleanup(user_keys.user_models.clear)
        self.client = self.new_client()

        self.answer = self.start_patch("app.api.main.answer_question", return_value=ANSWER)
        self.check = self.start_patch("app.api.user_keys.check_llm")

    def start_patch(self, target, **settings):
        patcher = patch(target, **settings)
        self.addCleanup(patcher.stop)
        return patcher.start()

    def new_client(self):
        return TestClient(app, base_url="https://testserver", client=(VISITOR, 1234))

    def clear_usage(self):
        delete_usage = delete(FreeQuestionUsage).where(FreeQuestionUsage.visitor == VISITOR)
        with SessionLocal.begin() as session:
            session.execute(delete_usage)

    def ask(self, client=None, **settings):
        return (client or self.client).post("/chat", json={"message": "Hello"}, **settings)

    def test_exactly_three_free_questions(self):
        self.assertEqual([self.ask().status_code for _ in range(5)], [200, 200, 200, 403, 403])
        self.assertIs(self.answer.call_args.args[1], default_llm)
        self.assertEqual(self.client.get("/access").json()["free_remaining"], 0)

    def test_new_browser_or_fake_address_does_not_reset_the_limit(self):
        for _ in range(3):
            self.ask()
        self.assertEqual(self.ask(self.new_client()).status_code, 403)
        self.assertEqual(self.ask(headers={"X-Forwarded-For": "198.51.100.1"}).status_code, 403)

    def test_many_questions_at_once(self):
        with ThreadPoolExecutor(20) as pool:
            codes = list(pool.map(lambda _: self.ask(self.new_client()).status_code, range(20)))
        self.assertEqual(codes.count(200), 3)
        self.assertEqual(self.answer.call_count, 3)

    def test_failed_question_is_given_back(self):
        self.answer.side_effect = RuntimeError("failed")
        self.assertEqual(self.ask().status_code, 500)
        self.assertEqual(self.client.get("/access").json()["free_remaining"], 3)

    def test_own_key_is_used_instead_of_the_default(self):
        for _ in range(4):
            self.ask()
        saved = self.client.put("/api-key", json=KEY_REQUEST)
        self.assertEqual(saved.status_code, 200)
        self.assertNotIn(SECRET, saved.text + str(saved.headers))
        self.assertIn("HttpOnly", saved.headers["set-cookie"])
        self.assertIn("Secure", saved.headers["set-cookie"])

        for _ in range(4):
            self.assertEqual(self.ask().status_code, 200)
            llm = self.answer.call_args.args[1]
            self.assertEqual(llm.openrouter_api_key.get_secret_value(), SECRET)

        self.client.delete("/api-key")
        self.assertEqual(self.ask().status_code, 403)

    def test_lost_key_never_falls_back_to_the_default(self):
        self.client.put("/api-key", json=KEY_REQUEST)
        user_keys.user_models.clear()
        self.assertEqual(self.ask().status_code, 401)
        self.assertTrue(self.client.get("/access").json()["key_expired"])
        self.answer.assert_not_called()

    def test_expired_key_is_not_used(self):
        self.client.put("/api-key", json=KEY_REQUEST)
        for saved in user_keys.user_models.values():
            saved.expires_at = 0
        self.assertEqual(self.ask().status_code, 401)

    def test_provider_errors_are_safe(self):
        for code, expected in {401: 400, 402: 429, 404: 400, 429: 429, 500: 502, None: 502}.items():
            with self.subTest(code=code), self.assertLogs("app.api.user_keys") as logs:
                self.check.side_effect = ProviderError(code)
                response = self.client.put("/api-key", json=KEY_REQUEST)
                self.assertEqual(response.status_code, expected)
                self.assertNotIn(SECRET, response.text + "".join(logs.output))
        self.assertEqual(user_keys.user_models, {})

    def test_google_errors_are_understood(self):
        error = RuntimeError("Google error")
        error.__cause__ = RuntimeError()
        error.__cause__.code = 429
        self.check.side_effect = error
        self.assertEqual(self.client.put("/api-key", json=KEY_REQUEST).status_code, 429)

    def test_provider_error_while_answering_is_safe(self):
        self.client.put("/api-key", json=KEY_REQUEST)
        self.answer.side_effect = ProviderError(401)
        with self.assertLogs() as logs:
            response = self.ask()
        self.assertEqual(response.status_code, 400)
        self.assertNotIn(SECRET, response.text + "".join(logs.output))

    def test_invalid_requests_do_not_repeat_the_key(self):
        response = self.client.put("/api-key", json={"provider": "openrouter", "api_key": SECRET})
        self.assertEqual(response.status_code, 422)
        self.assertNotIn(SECRET, response.text)

    def test_unsupported_provider(self):
        response = self.client.put("/api-key", json={**KEY_REQUEST, "provider": "huggingface"})
        self.assertEqual(response.status_code, 400)

    def test_visitor_addresses(self):
        self.assertEqual(trials.get_visitor("::ffff:203.0.113.7"), VISITOR)
        self.assertEqual(trials.get_visitor("2001:db8::1"), trials.get_visitor("2001:db8::ffff"))


if __name__ == "__main__":
    unittest.main()
