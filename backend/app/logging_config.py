import logging


def setup_logging() -> None:
    """Set a consistent format for application and server logs."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S"        
    )