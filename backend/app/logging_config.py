"""Logging setup that gives application logs a consistent format."""

import logging


def setup_logging() -> None:
    """Configure the shared format and level for application logs."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"        
    )
