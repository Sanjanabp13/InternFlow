import os
import boto3
from botocore.config import Config as BotoConfig
from flask import current_app


def _boto_kwargs():
    cfg = current_app.config
    kwargs = {"region_name": cfg["AWS_REGION"]}
    if cfg["AWS_ACCESS_KEY_ID"] and cfg["AWS_SECRET_ACCESS_KEY"]:
        kwargs["aws_access_key_id"] = cfg["AWS_ACCESS_KEY_ID"]
        kwargs["aws_secret_access_key"] = cfg["AWS_SECRET_ACCESS_KEY"]
    return kwargs


def get_bedrock_runtime():
    cfg = current_app.config
    bearer = os.getenv("AWS_BEARER_TOKEN_BEDROCK") or cfg.get("AWS_BEARER_TOKEN_BEDROCK")
    if bearer:
        # boto3 >= 1.39 picks up AWS_BEARER_TOKEN_BEDROCK from the environment
        # automatically and uses it as the Bedrock API key. We force it here so the
        # value from .env always wins, and use an isolated session so any leftover
        # AWS_ACCESS_KEY_ID/SECRET in os.environ don't trigger SigV4 fallback.
        os.environ["AWS_BEARER_TOKEN_BEDROCK"] = bearer
        session = boto3.session.Session(
            aws_access_key_id=None,
            aws_secret_access_key=None,
            aws_session_token=None,
            region_name=cfg["AWS_REGION"],
        )
        return session.client(
            "bedrock-runtime",
            region_name=cfg["AWS_REGION"],
            config=BotoConfig(retries={"max_attempts": 2}),
        )
    return boto3.client(
        "bedrock-runtime",
        config=BotoConfig(retries={"max_attempts": 2}),
        **_boto_kwargs(),
    )


def get_s3_client():
    kwargs = _boto_kwargs()
    endpoint = current_app.config.get("S3_ENDPOINT_URL")
    if endpoint:
        kwargs["endpoint_url"] = endpoint
    return boto3.client("s3", **kwargs)


def get_cloudwatch_logs():
    return boto3.client("logs", **_boto_kwargs())
