
DELETE FROM user_subscriptions WHERE user_id IN ('user1', 'user2', 'user3');
DELETE FROM refund_requests WHERE user_id IN ('user1', 'user2');
DELETE FROM api_keys WHERE service_name IN ('openai', 'elevenlabs', 'runway');
