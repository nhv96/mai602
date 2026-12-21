# The price model service. The code is in ./model (in git). The trained files (model/models, model/data)
# are not in git: docker-compose mounts the whole ./model folder at /model, so they are never baked into the image.
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 && rm -rf /var/lib/apt/lists/*
WORKDIR /model
COPY model/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
EXPOSE 8000
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "8000"]
