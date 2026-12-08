# /api/*: MX check and incident intake. Build first: `npm run build:api`.

data "aws_caller_identity" "current" {}

resource "random_password" "origin_secret" {
  length  = 48
  special = false
}

# The webhook URL is a secret: Tofu creates the parameter with a placeholder and
# never touches the value again. Set it once:
#   aws ssm put-parameter --region eu-central-2 --name /rhosys-recovery/discord-webhook-url \
#     --type SecureString --overwrite --value 'https://discord.com/api/webhooks/…'
resource "aws_ssm_parameter" "discord_webhook" {
  name        = "/rhosys-recovery/discord-webhook-url"
  description = "Discord webhook for incident alerts (set out of band)"
  type        = "SecureString"
  value       = "unset"
  lifecycle {
    ignore_changes = [value]
  }
}

data "archive_file" "api" {
  type        = "zip"
  source_file = "${path.module}/../api/dist/index.mjs"
  output_path = "${path.module}/lambda.zip"
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/rhosys-recovery-api"
  retention_in_days = 30
}

data "aws_iam_policy_document" "assume_lambda" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "api" {
  name_prefix        = "rhosys-recovery-api-"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}

data "aws_iam_policy_document" "api" {
  statement {
    sid       = "Logs"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.api.arn}:*"]
  }
  statement {
    sid       = "Webhook"
    actions   = ["ssm:GetParameter"]
    resources = [aws_ssm_parameter.discord_webhook.arn]
  }
  statement {
    sid       = "Mail"
    actions   = ["ses:SendEmail"]
    resources = ["arn:aws:ses:${var.ses_region}:${data.aws_caller_identity.current.account_id}:identity/${var.ses_identity}"]
  }
}

resource "aws_iam_role_policy" "api" {
  role   = aws_iam_role.api.id
  policy = data.aws_iam_policy_document.api.json
}

resource "aws_lambda_function" "api" {
  function_name    = "rhosys-recovery-api"
  role             = aws_iam_role.api.arn
  runtime          = "nodejs22.x"
  architectures    = ["arm64"]
  handler          = "index.handler"
  filename         = data.archive_file.api.output_path
  source_code_hash = data.archive_file.api.output_base64sha256
  memory_size      = 256
  timeout          = 12
  # A hard ceiling against floods; normal load is a handful of reports a day.
  reserved_concurrent_executions = 10

  environment {
    variables = {
      SITE_URL              = "https://${var.domain_name}"
      ORIGIN_SECRET         = random_password.origin_secret.result
      DESK_EMAIL            = var.desk_email
      MAIL_FROM             = var.mail_from
      SES_REGION            = var.ses_region
      DISCORD_WEBHOOK_PARAM = aws_ssm_parameter.discord_webhook.name
      DISCORD_ROLE_ID       = var.discord_role_id
      NODE_OPTIONS          = "--enable-source-maps"
    }
  }

  logging_config {
    log_format = "Text"
    log_group  = aws_cloudwatch_log_group.api.name
  }

  depends_on = [aws_iam_role_policy.api]
}

# Public URL, guarded by X-Origin-Verify (OAC would require clients to sign POST bodies).
resource "aws_lambda_function_url" "api" {
  function_name      = aws_lambda_function.api.function_name
  authorization_type = "NONE"
}

# Public function URLs need both statements (InvokeFunctionUrl, and since
# October 2025 InvokeFunction restricted to calls made through the URL).
resource "aws_lambda_permission" "url" {
  statement_id           = "FunctionURLAllowPublicAccess"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.api.function_name
  principal              = "*"
  function_url_auth_type = "NONE"
}

resource "aws_lambda_permission" "url_invoke" {
  statement_id             = "FunctionURLInvokeAllowPublicAccess"
  action                   = "lambda:InvokeFunction"
  function_name            = aws_lambda_function.api.function_name
  principal                = "*"
  invoked_via_function_url = true
}
