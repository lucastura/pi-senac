// ─── USERS ───────────────────────────────────────────────
export const users = [
  { id: 1, name: 'Dr. Ana Lima',     email: 'admin@clinic.com',  password: '123456', role: 'admin',  active: true,  joined: '2023-01-10' },
  { id: 2, name: 'Dr. Carlos Souza', email: 'doctor@clinic.com', password: '123456', role: 'doctor', active: true,  joined: '2023-03-22' },
  { id: 3, name: 'Maria Santos',     email: 'staff@clinic.com',  password: '123456', role: 'staff',  active: true,  joined: '2023-06-15' },
  { id: 4, name: 'João Ferreira',    email: 'staff2@clinic.com', password: '123456', role: 'staff',  active: false, joined: '2023-09-01' },
]

// ─── INVENTORY ───────────────────────────────────────────
export const inventory = [
  { id: 1,  name: 'Amoxicillin',   dosage: 500,  unit: 'mg', category: 'Antibiotics',   stock: 240, minStock: 50,  price: 12.50,  supplier: 'FarmaPlus',    expiry: '2025-08-01' },
  { id: 2,  name: 'Ibuprofen',     dosage: 400,  unit: 'mg', category: 'Analgesics',    stock: 180, minStock: 40,  price: 8.90,   supplier: 'MedSupply',    expiry: '2025-11-15' },
  { id: 3,  name: 'Paracetamol',   dosage: 750,  unit: 'mg', category: 'Analgesics',    stock: 30,  minStock: 50,  price: 5.50,   supplier: 'FarmaPlus',    expiry: '2026-01-20' },
  { id: 4,  name: 'Omeprazole',    dosage: 20,   unit: 'mg', category: 'Gastro',        stock: 95,  minStock: 30,  price: 18.00,  supplier: 'BioMed',       expiry: '2025-09-10' },
  { id: 5,  name: 'Dipyrone',      dosage: 1000, unit: 'mg', category: 'Analgesics',    stock: 12,  minStock: 40,  price: 6.75,   supplier: 'MedSupply',    expiry: '2025-07-30' },
  { id: 6,  name: 'Cetirizine',    dosage: 10,   unit: 'mg', category: 'Antihistamine', stock: 150, minStock: 25,  price: 14.20,  supplier: 'AllerCare',    expiry: '2026-03-05' },
  { id: 7,  name: 'Metformin',     dosage: 850,  unit: 'mg', category: 'Diabetes',      stock: 200, minStock: 60,  price: 9.30,   supplier: 'BioMed',       expiry: '2026-02-18' },
  { id: 8,  name: 'Atorvastatin',  dosage: 20,   unit: 'mg', category: 'Cardiology',    stock: 8,   minStock: 30,  price: 22.00,  supplier: 'CardioSupply', expiry: '2025-12-01' },
  { id: 9,  name: 'Azithromycin',  dosage: 500,  unit: 'mg', category: 'Antibiotics',   stock: 60,  minStock: 20,  price: 28.50,  supplier: 'FarmaPlus',    expiry: '2025-10-22' },
  { id: 10, name: 'Losartan',      dosage: 50,   unit: 'mg', category: 'Cardiology',    stock: 110, minStock: 35,  price: 16.80,  supplier: 'CardioSupply', expiry: '2026-04-14' },
  { id: 11, name: 'Amoxicillin',   dosage: 250,  unit: 'mg', category: 'Antibiotics',   stock: 95,  minStock: 30,  price: 9.80,   supplier: 'FarmaPlus',    expiry: '2025-08-01' },
  { id: 12, name: 'Ibuprofen',     dosage: 600,  unit: 'mg', category: 'Analgesics',    stock: 75,  minStock: 30,  price: 11.20,  supplier: 'MedSupply',    expiry: '2025-11-15' },
  { id: 13, name: 'Atorvastatin',  dosage: 40,   unit: 'mg', category: 'Cardiology',    stock: 55,  minStock: 20,  price: 31.00,  supplier: 'CardioSupply', expiry: '2025-12-01' },
  { id: 14, name: 'Omeprazole',    dosage: 40,   unit: 'mg', category: 'Gastro',        stock: 40,  minStock: 20,  price: 24.00,  supplier: 'BioMed',       expiry: '2025-09-10' },
  { id: 15, name: 'Metformin',     dosage: 500,  unit: 'mg', category: 'Diabetes',      stock: 160, minStock: 50,  price: 7.60,   supplier: 'BioMed',       expiry: '2026-02-18' },
]

// ─── SALES ───────────────────────────────────────────────
export const sales = [
  { id: 1,  productId: 1,  productName: 'Amoxicillin',  dosage: 500,  unit: 'mg', qty: 3,  total: 37.50,  date: '2024-06-01', cashier: 'Maria Santos',  method: 'Card' },
  { id: 2,  productId: 2,  productName: 'Ibuprofen',    dosage: 400,  unit: 'mg', qty: 2,  total: 17.80,  date: '2024-06-01', cashier: 'Maria Santos',  method: 'Cash' },
  { id: 3,  productId: 4,  productName: 'Omeprazole',   dosage: 20,   unit: 'mg', qty: 1,  total: 18.00,  date: '2024-06-02', cashier: 'João Ferreira', method: 'Card' },
  { id: 4,  productId: 7,  productName: 'Metformin',    dosage: 850,  unit: 'mg', qty: 4,  total: 37.20,  date: '2024-06-02', cashier: 'Maria Santos',  method: 'Cash' },
  { id: 5,  productId: 6,  productName: 'Cetirizine',   dosage: 10,   unit: 'mg', qty: 2,  total: 28.40,  date: '2024-06-03', cashier: 'João Ferreira', method: 'PIX'  },
  { id: 6,  productId: 10, productName: 'Losartan',     dosage: 50,   unit: 'mg', qty: 3,  total: 50.40,  date: '2024-06-03', cashier: 'Maria Santos',  method: 'Card' },
  { id: 7,  productId: 3,  productName: 'Paracetamol',  dosage: 750,  unit: 'mg', qty: 5,  total: 27.50,  date: '2024-06-04', cashier: 'Maria Santos',  method: 'Cash' },
  { id: 8,  productId: 9,  productName: 'Azithromycin', dosage: 500,  unit: 'mg', qty: 1,  total: 28.50,  date: '2024-06-04', cashier: 'João Ferreira', method: 'Card' },
  { id: 9,  productId: 8,  productName: 'Atorvastatin', dosage: 20,   unit: 'mg', qty: 2,  total: 44.00,  date: '2024-06-05', cashier: 'Maria Santos',  method: 'PIX'  },
  { id: 10, productId: 5,  productName: 'Dipyrone',     dosage: 1000, unit: 'mg', qty: 6,  total: 40.50,  date: '2024-06-05', cashier: 'João Ferreira', method: 'Cash' },
]