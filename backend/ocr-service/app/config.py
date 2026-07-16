import os


def get_engine_name() -> str:
    return os.environ.get("OCR_ENGINE", "mock").strip().lower()


CONFIDENCE_THRESHOLD = float(os.environ.get("OCR_CONFIDENCE_THRESHOLD", "0.6"))
