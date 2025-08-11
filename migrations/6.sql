
INSERT INTO user_subscriptions (user_id, subscription_tier, start_date, payment_status, amount, currency) VALUES 
('user1', 'basic', '2025-01-01', 'active', 19.00, 'USD'),
('user2', 'pro', '2025-01-15', 'active', 49.00, 'USD'),
('user3', 'basic', '2024-12-01', 'cancelled', 19.00, 'USD');

INSERT INTO refund_requests (user_id, amount, reason, status) VALUES 
('user1', 19.00, 'Not satisfied with video quality', 'pending'),
('user2', 49.00, 'Billing error - charged twice', 'pending');

INSERT INTO api_keys (service_name, key_name, api_key, description, is_active) VALUES 
('openai', 'GPT-4 API Key', 'sk-demo-key-12345', 'Primary OpenAI API key for text generation', 1),
('elevenlabs', 'Voice Generation', 'el-demo-key-67890', 'Text-to-speech for video narration', 1),
('runway', 'Video Generation', 'rw-demo-key-abcde', 'AI video generation service', 0);
