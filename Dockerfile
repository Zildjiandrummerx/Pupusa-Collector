FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .

RUN pip3 install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8080

ENV DEBUG=False
ENV PORT=8080
ENV LOG_FILE=/data/logs/logs.txt

CMD ["python", "app.py"]