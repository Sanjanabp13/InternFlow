import io
import os
import uuid
from flask import current_app
from .aws_clients import get_s3_client


LOCAL_FALLBACK_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "_localstore")
os.makedirs(LOCAL_FALLBACK_DIR, exist_ok=True)


def _local_save(key: str, data: bytes) -> str:
    path = os.path.join(LOCAL_FALLBACK_DIR, key.replace("/", "__"))
    with open(path, "wb") as f:
        f.write(data)
    return key


def _local_read(key: str) -> bytes:
    path = os.path.join(LOCAL_FALLBACK_DIR, key.replace("/", "__"))
    with open(path, "rb") as f:
        return f.read()


def upload_bytes(prefix: str, filename: str, data: bytes, content_type: str = "application/octet-stream") -> str:
    safe_name = filename.replace(" ", "_")
    key = f"{prefix}/{uuid.uuid4().hex}_{safe_name}"
    bucket = current_app.config["S3_BUCKET"]
    try:
        s3 = get_s3_client()
        s3.put_object(Bucket=bucket, Key=key, Body=data, ContentType=content_type)
        return key
    except Exception as e:
        current_app.logger.warning(f"S3 upload failed, using local fallback: {e}")
        return _local_save(key, data)


def download_bytes(key: str) -> bytes:
    bucket = current_app.config["S3_BUCKET"]
    try:
        s3 = get_s3_client()
        obj = s3.get_object(Bucket=bucket, Key=key)
        return obj["Body"].read()
    except Exception as e:
        current_app.logger.warning(f"S3 download failed, trying local: {e}")
        return _local_read(key)


def generate_presigned(key: str, expires: int = 900) -> str:
    bucket = current_app.config["S3_BUCKET"]
    try:
        s3 = get_s3_client()
        return s3.generate_presigned_url(
            "get_object", Params={"Bucket": bucket, "Key": key}, ExpiresIn=expires
        )
    except Exception as e:
        current_app.logger.warning(f"presign failed: {e}")
        return ""
