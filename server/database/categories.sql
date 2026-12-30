CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO categories (name, slug, description)
VALUES
('Apple', 'apple', 'Fresh and delicious apples'),
('Citrus Fruits', 'citrus-fruits', 'Fresh citrus fruits'),
('Tropical Fruits', 'tropical-fruits', 'Fresh tropical fruits'),
('Banana', 'banana', 'Fresh and sweet bananas'),
('Grapes', 'grapes', 'Fresh grapes'),
('Melons', 'melons', 'Fresh melons'),
('Berries', 'berries', 'Fresh and delicious berries'),
('Pineapple', 'pineapple', 'Fresh tropical pineapples')
ON CONFLICT (slug) DO NOTHING;