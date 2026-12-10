-- تعديل المخزون مباشرة
-- استبدل القيم حسب احتياجك

-- 1. شوف الـ branches المتاحة
SELECT id, name FROM branches;

-- 2. شوف الـ stock الحالي للمنتج
SELECT * FROM stock WHERE product_id = 2;

-- 3. لو مفيش record، أضف واحد جديد (غيّر branch_id حسب فرعك)
INSERT INTO stock (product_id, branch_id, qty, avg_cost, created_at, updated_at) 
VALUES (2, 1, 5, 12300, NOW(), NOW())
ON DUPLICATE KEY UPDATE qty = 5, updated_at = NOW();

-- أو لو عايز تزود الكمية بدل ما تحددها:
UPDATE stock 
SET qty = qty + 5, updated_at = NOW() 
WHERE product_id = 2 AND branch_id = 1;

-- 4. تحقق من النتيجة
SELECT p.name, b.name as branch, s.qty 
FROM stock s
JOIN products p ON s.product_id = p.id
JOIN branches b ON s.branch_id = b.id
WHERE p.id = 2;
