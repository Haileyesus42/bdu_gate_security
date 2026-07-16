# This image ships with OCR_ENGINE=mock by default (requirements.txt keeps
# paddleocr/paddlepaddle commented out — they're large and GPU-oriented). For a real
# deployment: uncomment those two lines in requirements.txt, set OCR_ENGINE=paddleocr-vl,
# and prefer a GPU base image — PaddleOCR publishes official CUDA-ready images that are
# a better starting point than layering paddlepaddle onto python:slim by hand.
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

ENV OCR_ENGINE=mock

EXPOSE 8100
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8100"]
