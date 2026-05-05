const bcrypt = require('bcryptjs')

// ─────────────────────────────────────────────────────────────
//  USERS  (passwords pre-hashed; plain text for reference below)
//  admin@gesf.ar   → 123456
//  dr.ana@gesf.ar  → 123456
//  maria@gesf.ar   → 123456
//  joao@gesf.ar    → 123456
// ─────────────────────────────────────────────────────────────
const HASH = bcrypt.hashSync('123456', 10)

const users = [
  { id: 1, name: 'Dr. Ana Lima',     email: 'admin@gesf.ar',  password: HASH, role: 'admin',  active: true, joined: '2023-01-10' },
  { id: 2, name: 'Dr. Carlos Souza', email: 'dr.ana@gesf.ar', password: HASH, role: 'doctor', active: true, joined: '2023-02-14' },
  { id: 3, name: 'Maria Santos',     email: 'maria@gesf.ar',  password: HASH, role: 'staff',  active: true, joined: '2023-03-01' },
  { id: 4, name: 'João Ferreira',    email: 'joao@gesf.ar',   password: HASH, role: 'staff',  active: true, joined: '2023-04-20' },
]

// ─────────────────────────────────────────────────────────────
//  INVENTORY  — 20 medications with full stakeholder fields
//
//  Fields:
//    name            Nome do medicamento
//    activeName      Nome do ativo/fármaco
//    indication      Indicação terapêutica
//    dosage          Dosagem (número)
//    unit            Unidade da dosagem (mg, ml, etc.)
//    therapeuticForm Forma terapêutica (comprimido, cápsula, gotas…)
//    unitsPerBox     Quantidade de unidades por caixa (null = não rastreado)
//    batchNumber     Lote
//    expiry          Validade (MM/YYYY)
//    stock           Quantidade em estoque (unidades totais disponíveis)
//    stockBoxes      Número de caixas em estoque (informativo)
//    minStock        Estoque mínimo (unidades — para alertas)
//    laboratory      Laboratório / fabricante
//    category        Categoria terapêutica
// ─────────────────────────────────────────────────────────────
const inventory = [
  // ── Original 15 medications (enriched with new fields) ───────
  {
    id: 1,
    name: 'Amoxicillin',
    activeName: 'amoxicilina tri-hidratada',
    indication: 'Infecções bacterianas: trato respiratório, urinário, pele e tecidos moles.',
    dosage: 500, unit: 'mg',
    therapeuticForm: 'cápsula',
    unitsPerBox: null, batchNumber: 'AMX5001',
    expiry: '08/2025',
    stock: 240, stockBoxes: null, minStock: 50,
    laboratory: 'FarmaPlus', category: 'Antibióticos',
  },
  {
    id: 2,
    name: 'Ibuprofen',
    activeName: 'ibuprofeno',
    indication: 'Anti-inflamatório, analgésico e antipirético. Dores leves a moderadas, febre.',
    dosage: 400, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'IBU4002',
    expiry: '11/2025',
    stock: 180, stockBoxes: null, minStock: 40,
    laboratory: 'MedSupply', category: 'Analgésicos',
  },
  {
    id: 3,
    name: 'Paracetamol',
    activeName: 'paracetamol',
    indication: 'Analgésico e antipirético. Dores leves a moderadas, febre.',
    dosage: 750, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'PAR7503',
    expiry: '01/2026',
    stock: 30, stockBoxes: null, minStock: 50,
    laboratory: 'FarmaPlus', category: 'Analgésicos',
  },
  {
    id: 4,
    name: 'Omeprazole',
    activeName: 'omeprazol',
    indication: 'Inibidor de bomba de prótons. Gastrite, refluxo, úlcera péptica.',
    dosage: 20, unit: 'mg',
    therapeuticForm: 'cápsula',
    unitsPerBox: null, batchNumber: 'OMP2004',
    expiry: '09/2025',
    stock: 95, stockBoxes: null, minStock: 30,
    laboratory: 'BioMed', category: 'Gastro',
  },
  {
    id: 5,
    name: 'Dipyrone',
    activeName: 'dipirona monoidratada',
    indication: 'Analgésico e antipirético. Cólicas, dores intensas, febre alta.',
    dosage: 1000, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'DIP1005',
    expiry: '07/2025',
    stock: 12, stockBoxes: null, minStock: 40,
    laboratory: 'MedSupply', category: 'Analgésicos',
  },
  {
    id: 6,
    name: 'Cetirizine',
    activeName: 'cloridrato de cetirizina',
    indication: 'Anti-histamínico. Rinite alérgica, urticária, alergia sazonal.',
    dosage: 10, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'CET1006',
    expiry: '03/2026',
    stock: 150, stockBoxes: null, minStock: 25,
    laboratory: 'AllerCare', category: 'Anti-histamínico',
  },
  {
    id: 7,
    name: 'Metformin',
    activeName: 'cloridrato de metformina',
    indication: 'Antidiabético oral. Diabetes tipo 2, resistência à insulina.',
    dosage: 850, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'MET8507',
    expiry: '02/2026',
    stock: 200, stockBoxes: null, minStock: 60,
    laboratory: 'BioMed', category: 'Diabetes',
  },
  {
    id: 8,
    name: 'Atorvastatin',
    activeName: 'atorvastatina cálcica',
    indication: 'Estatina. Redução de colesterol LDL, prevenção cardiovascular.',
    dosage: 20, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'ATO2008',
    expiry: '12/2025',
    stock: 8, stockBoxes: null, minStock: 30,
    laboratory: 'CardioSupply', category: 'Cardiologia',
  },
  {
    id: 9,
    name: 'Azithromycin',
    activeName: 'azitromicina di-hidratada',
    indication: 'Antibiótico macrolídeo. Infecções respiratórias, pneumonia atípica, DSTs.',
    dosage: 500, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'AZI5009',
    expiry: '10/2025',
    stock: 60, stockBoxes: null, minStock: 20,
    laboratory: 'FarmaPlus', category: 'Antibióticos',
  },
  {
    id: 10,
    name: 'Losartan',
    activeName: 'losartana potássica',
    indication: 'Anti-hipertensivo (ARA II). Hipertensão arterial, insuficiência cardíaca.',
    dosage: 50, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'LOS5010',
    expiry: '04/2026',
    stock: 110, stockBoxes: null, minStock: 35,
    laboratory: 'CardioSupply', category: 'Cardiologia',
  },
  {
    id: 11,
    name: 'Amoxicillin',
    activeName: 'amoxicilina tri-hidratada',
    indication: 'Infecções bacterianas: otite, sinusite, faringite, trato urinário.',
    dosage: 250, unit: 'mg',
    therapeuticForm: 'cápsula',
    unitsPerBox: null, batchNumber: 'AMX2511',
    expiry: '08/2025',
    stock: 95, stockBoxes: null, minStock: 30,
    laboratory: 'FarmaPlus', category: 'Antibióticos',
  },
  {
    id: 12,
    name: 'Ibuprofen',
    activeName: 'ibuprofeno',
    indication: 'Anti-inflamatório, analgésico. Dores articulares, musculares, dismenorreia.',
    dosage: 600, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'IBU6012',
    expiry: '11/2025',
    stock: 75, stockBoxes: null, minStock: 30,
    laboratory: 'MedSupply', category: 'Analgésicos',
  },
  {
    id: 13,
    name: 'Atorvastatin',
    activeName: 'atorvastatina cálcica',
    indication: 'Estatina. Dislipidemia, hipercolesterolemia familiar, prevenção de IAM.',
    dosage: 40, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'ATO4013',
    expiry: '12/2025',
    stock: 55, stockBoxes: null, minStock: 20,
    laboratory: 'CardioSupply', category: 'Cardiologia',
  },
  {
    id: 14,
    name: 'Omeprazole',
    activeName: 'omeprazol',
    indication: 'IBP. Síndrome de Zollinger-Ellison, tratamento de úlcera péptica grave.',
    dosage: 40, unit: 'mg',
    therapeuticForm: 'cápsula',
    unitsPerBox: null, batchNumber: 'OMP4014',
    expiry: '09/2025',
    stock: 40, stockBoxes: null, minStock: 20,
    laboratory: 'BioMed', category: 'Gastro',
  },
  {
    id: 15,
    name: 'Metformin',
    activeName: 'cloridrato de metformina',
    indication: 'Antidiabético oral. Diabetes tipo 2, síndrome do ovário policístico.',
    dosage: 500, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: 'MET5015',
    expiry: '02/2026',
    stock: 160, stockBoxes: null, minStock: 50,
    laboratory: 'BioMed', category: 'Diabetes',
  },

  // ── 5 New medications from stakeholder ──────────────────────
  {
    id: 16,
    name: 'NISULID',
    activeName: 'nimesulida',
    indication: 'Anti-inflamatório não esteroidal (AINE). Alívio agudo de dores, inflamações e febre.',
    dosage: 100, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: '2507884',
    expiry: '08/2027',
    stock: 3, stockBoxes: 3, minStock: 5,
    laboratory: 'ACHE', category: 'Anti-inflamatório',
  },
  {
    id: 17,
    name: 'Cartigen HA',
    activeName: 'colágeno tipo II + MSM + ácido hialurônico',
    indication: 'Suplemento alimentar. Manutenção da função articular, saúde das cartilagens.',
    dosage: null, unit: null,
    therapeuticForm: 'comprimido',
    unitsPerBox: 2, batchNumber: '251305',
    expiry: '06/2027',
    stock: 14, stockBoxes: 7, minStock: 4,
    laboratory: 'FQM', category: 'Suplementos',
  },
  {
    id: 18,
    name: 'Vynaxa',
    activeName: 'rivaroxabana',
    indication: 'Anticoagulante oral (inibidor do fator Xa). Prevenção de AVC, embolias pulmonares e coágulos sanguíneos.',
    dosage: 10, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: 3, batchNumber: '4T1870',
    expiry: '03/2027',
    stock: 6, stockBoxes: 2, minStock: 6,
    laboratory: 'EMS', category: 'Anticoagulante',
  },
  {
    id: 19,
    name: 'Dolamin',
    activeName: 'cloridrato de lisina, acetilsalicilato',
    indication: 'Analgésico e anti-inflamatório. Alívio de dores musculares, cefaleia, cólicas e processos inflamatórios.',
    dosage: 250, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: 2, batchNumber: '252193',
    expiry: '09/2028',
    stock: 4, stockBoxes: 2, minStock: 4,
    laboratory: 'FQM', category: 'Analgésicos',
  },
  {
    id: 20,
    name: 'PRODYGO',
    activeName: 'cetoprofeno',
    indication: 'Anti-inflamatório, analgésico. Dores intensas, febre, reumatismo, lesão ortopédica, dor de garganta, enxaqueca.',
    dosage: 150, unit: 'mg',
    therapeuticForm: 'comprimido',
    unitsPerBox: null, batchNumber: '996210',
    expiry: '05/2027',
    stock: 3, stockBoxes: 3, minStock: 5,
    laboratory: 'GROSS', category: 'Anti-inflamatório',
  },
]

// ─────────────────────────────────────────────────────────────
//  PATIENTS
// ─────────────────────────────────────────────────────────────
const patients = [
  { id: 1,  name: 'Roberto Alves',    dob: '1965-04-12', phone: '(11) 98765-4321', email: 'roberto.alves@email.com',  doctor: 'Dr. Carlos Souza', lastVisit: '2024-06-01', condition: 'Hipertensão',    active: true,  notes: 'Paciente em uso contínuo de Losartan 50mg. Pressão controlada na última consulta.' },
  { id: 2,  name: 'Fernanda Costa',   dob: '1978-09-23', phone: '(21) 99234-5678', email: 'fernanda.costa@email.com', doctor: 'Dr. Ana Lima',     lastVisit: '2024-06-02', condition: 'Diabetes Tipo 2', active: true,  notes: 'Metformina 500mg/dia. HbA1c em controle. Dieta supervisionada.' },
  { id: 3,  name: 'Marcos Pereira',   dob: '1972-01-07', phone: '(31) 97654-3210', email: 'marcos.pereira@email.com', doctor: 'Dr. Carlos Souza', lastVisit: '2024-06-03', condition: 'Dislipidemia',   active: true,  notes: 'Atorvastatina 20mg à noite. Perfil lipídico melhorou 30%.' },
  { id: 4,  name: 'Juliana Mendes',   dob: '1990-07-15', phone: '(41) 96543-2109', email: 'juliana.mendes@email.com', doctor: 'Dr. Ana Lima',     lastVisit: '2024-06-03', condition: 'Rinite Alérgica', active: true,  notes: 'Cetirizina 10mg à noite. Episódios frequentes na primavera.' },
  { id: 5,  name: 'Carlos Eduardo',   dob: '1955-11-30', phone: '(51) 95432-1098', email: 'carlos.edu@email.com',     doctor: 'Dr. Carlos Souza', lastVisit: '2024-05-20', condition: 'Cardiopatia',    active: true,  notes: 'Acompanhamento cardiológico bimestral. ECG normal.' },
  { id: 6,  name: 'Patricia Lima',    dob: '1985-03-08', phone: '(61) 94321-0987', email: 'patricia.lima@email.com',  doctor: 'Dr. Ana Lima',     lastVisit: '2024-06-02', condition: 'Infecção Resp.', active: true,  notes: '' },
  { id: 7,  name: 'Anderson Silva',   dob: '1968-06-19', phone: '(71) 93210-9876', email: 'anderson.silva@email.com', doctor: 'Dr. Carlos Souza', lastVisit: '2024-06-01', condition: 'Diabetes Tipo 2', active: true,  notes: 'Metformina 850mg 2x ao dia. Glicemia de jejum controlada.' },
  { id: 8,  name: 'Camila Rodrigues', dob: '1993-12-02', phone: '(81) 92109-8765', email: 'camila.rod@email.com',     doctor: 'Dr. Carlos Souza', lastVisit: '2024-06-01', condition: 'Hipertensão',    active: true,  notes: 'Hipertensão leve. Losartan 50mg. Retorno em 30 dias.' },
  { id: 9,  name: 'Bruno Nascimento', dob: '2001-05-14', phone: '(91) 91098-7654', email: 'bruno.nasc@email.com',     doctor: 'Dr. Ana Lima',     lastVisit: '2024-06-02', condition: 'Rinite Alérgica', active: true,  notes: 'Paciente jovem. Rinite perene. Cetirizina conforme necessidade.' },
  { id: 10, name: 'Luciana Barros',   dob: '1960-08-25', phone: '(11) 90987-6543', email: 'luciana.barros@email.com', doctor: 'Dr. Ana Lima',     lastVisit: '2024-06-02', condition: 'Dislipidemia',   active: false, notes: 'Paciente inativa. Atorvastatina 40mg. Aguardando retorno.' },
]

// ─────────────────────────────────────────────────────────────
//  DISPENSING RECORDS — includes batchNumber field
// ─────────────────────────────────────────────────────────────
const dispensing = [
  { id: 1,  date: '2024-06-01', time: '08:15', patientId: 1,  patientName: 'Roberto Alves',    medicineId: 10, medicineName: 'Losartan',     medicineDosage: 50,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'LOS5010', quantity: 30, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Uso contínuo para controle de hipertensão. Retorno em 30 dias.' },
  { id: 2,  date: '2024-06-01', time: '08:40', patientId: 7,  patientName: 'Anderson Silva',   medicineId: 7,  medicineName: 'Metformin',    medicineDosage: 850,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'MET8507', quantity: 60, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Diabetes tipo 2. Tomar 2x ao dia com as refeições.' },
  { id: 3,  date: '2024-06-01', time: '09:10', patientId: 2,  patientName: 'Fernanda Costa',   medicineId: 15, medicineName: 'Metformin',    medicineDosage: 500,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'MET5015', quantity: 30, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Ajuste de dose. Paciente relata boa tolerância.' },
  { id: 4,  date: '2024-06-01', time: '09:45', patientId: 4,  patientName: 'Juliana Mendes',   medicineId: 6,  medicineName: 'Cetirizine',   medicineDosage: 10,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'CET1006', quantity: 30, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Alergia sazonal. 1 comprimido à noite antes de dormir.' },
  { id: 5,  date: '2024-06-01', time: '14:20', patientId: 3,  patientName: 'Marcos Pereira',   medicineId: 8,  medicineName: 'Atorvastatin', medicineDosage: 20,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'ATO2008', quantity: 30, dispensedBy: 'Maria Santos',     dispensedById: 3, note: 'Controle de colesterol. Conforme prescrição do Dr. Carlos Souza.' },
  { id: 6,  date: '2024-06-01', time: '15:05', patientId: 8,  patientName: 'Camila Rodrigues', medicineId: 10, medicineName: 'Losartan',     medicineDosage: 50,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'LOS5010', quantity: 30, dispensedBy: 'Maria Santos',     dispensedById: 3, note: 'Renovação de receita. Hipertensão controlada.' },
  { id: 7,  date: '2024-06-02', time: '08:00', patientId: 2,  patientName: 'Fernanda Costa',   medicineId: 4,  medicineName: 'Omeprazole',   medicineDosage: 20,   medicineUnit: 'mg', therapeuticForm: 'cápsula',    batchNumber: 'OMP2004', quantity: 14, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Paciente com queixa de refluxo. Tomar 30 min antes do café.' },
  { id: 8,  date: '2024-06-02', time: '08:50', patientId: 10, patientName: 'Luciana Barros',   medicineId: 13, medicineName: 'Atorvastatin', medicineDosage: 40,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'ATO4013', quantity: 30, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Aumento de dose conforme exame lipídico. Retorno em 60 dias.' },
  { id: 9,  date: '2024-06-02', time: '09:30', patientId: 1,  patientName: 'Roberto Alves',    medicineId: 2,  medicineName: 'Ibuprofen',    medicineDosage: 400,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'IBU4002', quantity: 10, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Dor muscular ocasional. Uso se necessário, máx 3x ao dia.' },
  { id: 10, date: '2024-06-02', time: '14:00', patientId: 6,  patientName: 'Patricia Lima',    medicineId: 9,  medicineName: 'Azithromycin', medicineDosage: 500,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'AZI5009', quantity: 5,  dispensedBy: 'João Ferreira',    dispensedById: 4, note: 'Infecção respiratória. 1 comprimido/dia por 5 dias.' },
  { id: 11, date: '2024-06-02', time: '14:45', patientId: 9,  patientName: 'Bruno Nascimento', medicineId: 6,  medicineName: 'Cetirizine',   medicineDosage: 10,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'CET1006', quantity: 20, dispensedBy: 'João Ferreira',    dispensedById: 4, note: 'Rinite alérgica. Uso contínuo conforme prescrição.' },
  { id: 12, date: '2024-06-03', time: '08:20', patientId: 4,  patientName: 'Juliana Mendes',   medicineId: 1,  medicineName: 'Amoxicillin',  medicineDosage: 500,  medicineUnit: 'mg', therapeuticForm: 'cápsula',    batchNumber: 'AMX5001', quantity: 14, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Amigdalite bacteriana confirmada. 1 cápsula de 8/8h por 7 dias.' },
  { id: 13, date: '2024-06-03', time: '09:00', patientId: 6,  patientName: 'Patricia Lima',    medicineId: 3,  medicineName: 'Paracetamol',  medicineDosage: 750,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'PAR7503', quantity: 20, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Para febre e dor. Uso se necessário, intervalos de 6h.' },
  { id: 14, date: '2024-06-03', time: '09:40', patientId: 7,  patientName: 'Anderson Silva',   medicineId: 4,  medicineName: 'Omeprazole',   medicineDosage: 20,   medicineUnit: 'mg', therapeuticForm: 'cápsula',    batchNumber: 'OMP2004', quantity: 14, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Gastrite associada ao uso de metformina. Tomar em jejum.' },
  { id: 15, date: '2024-06-03', time: '10:15', patientId: 3,  patientName: 'Marcos Pereira',   medicineId: 10, medicineName: 'Losartan',     medicineDosage: 50,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'LOS5010', quantity: 30, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Renovação mensal. Retorno em 30 dias.' },
  { id: 16, date: '2024-06-03', time: '14:30', patientId: 5,  patientName: 'Carlos Eduardo',   medicineId: 8,  medicineName: 'Atorvastatin', medicineDosage: 20,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'ATO2008', quantity: 30, dispensedBy: 'Maria Santos',     dispensedById: 3, note: 'Cardiopatia. Uso contínuo. Retorno bimestral.' },
  { id: 17, date: '2024-06-04', time: '08:30', patientId: 2,  patientName: 'Fernanda Costa',   medicineId: 7,  medicineName: 'Metformin',    medicineDosage: 850,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'MET8507', quantity: 30, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Ajuste de posologia. 1 comprimido ao almoço e jantar.' },
  { id: 18, date: '2024-06-04', time: '09:20', patientId: 8,  patientName: 'Camila Rodrigues', medicineId: 6,  medicineName: 'Cetirizine',   medicineDosage: 10,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'CET1006', quantity: 14, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Urticária de contato. Uso por 14 dias.' },
  { id: 19, date: '2024-06-04', time: '10:00', patientId: 1,  patientName: 'Roberto Alves',    medicineId: 13, medicineName: 'Atorvastatin', medicineDosage: 40,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'ATO4013', quantity: 30, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Aumento de dose. Exame lipídico com LDL elevado.' },
  { id: 20, date: '2024-06-04', time: '14:15', patientId: 9,  patientName: 'Bruno Nascimento', medicineId: 11, medicineName: 'Amoxicillin',  medicineDosage: 250,  medicineUnit: 'mg', therapeuticForm: 'cápsula',    batchNumber: 'AMX2511', quantity: 21, dispensedBy: 'João Ferreira',    dispensedById: 4, note: 'Sinusite bacteriana. 3x ao dia por 7 dias.' },
  { id: 21, date: '2024-06-05', time: '08:45', patientId: 4,  patientName: 'Juliana Mendes',   medicineId: 15, medicineName: 'Metformin',    medicineDosage: 500,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'MET5015', quantity: 30, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Manutenção de dose. Glicemia estável.' },
  { id: 22, date: '2024-06-05', time: '09:15', patientId: 5,  patientName: 'Carlos Eduardo',   medicineId: 10, medicineName: 'Losartan',     medicineDosage: 50,   medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'LOS5010', quantity: 30, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Cardiopatia + hipertensão. Uso contínuo.' },
  { id: 23, date: '2024-06-05', time: '10:30', patientId: 7,  patientName: 'Anderson Silva',   medicineId: 14, medicineName: 'Omeprazole',   medicineDosage: 40,   medicineUnit: 'mg', therapeuticForm: 'cápsula',    batchNumber: 'OMP4014', quantity: 14, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Gastrite severa. Dose reforçada por 2 semanas.' },
  { id: 24, date: '2024-06-05', time: '14:00', patientId: 3,  patientName: 'Marcos Pereira',   medicineId: 12, medicineName: 'Ibuprofen',    medicineDosage: 600,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'IBU6012', quantity: 10, dispensedBy: 'Maria Santos',     dispensedById: 3, note: 'Dor articular aguda. Uso com refeições, máx 3x ao dia.' },
  { id: 25, date: '2024-06-05', time: '15:20', patientId: 6,  patientName: 'Patricia Lima',    medicineId: 3,  medicineName: 'Paracetamol',  medicineDosage: 750,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'PAR7503', quantity: 10, dispensedBy: 'Maria Santos',     dispensedById: 3, note: 'Febre pós-tratamento. Uso se temp > 38°C.' },
  { id: 26, date: '2024-06-06', time: '08:00', patientId: 2,  patientName: 'Fernanda Costa',   medicineId: 14, medicineName: 'Omeprazole',   medicineDosage: 40,   medicineUnit: 'mg', therapeuticForm: 'cápsula',    batchNumber: 'OMP4014', quantity: 14, dispensedBy: 'Dr. Ana Lima',     dispensedById: 1, note: 'Esofagite erosiva. 1 cápsula em jejum por 4 semanas.' },
  { id: 27, date: '2024-06-06', time: '09:10', patientId: 1,  patientName: 'Roberto Alves',    medicineId: 5,  medicineName: 'Dipyrone',     medicineDosage: 1000, medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'DIP1005', quantity: 10, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Dor lombar aguda. Uso se necessário, máx 3x ao dia.' },
  { id: 28, date: '2024-06-06', time: '10:00', patientId: 8,  patientName: 'Camila Rodrigues', medicineId: 4,  medicineName: 'Omeprazole',   medicineDosage: 20,   medicineUnit: 'mg', therapeuticForm: 'cápsula',    batchNumber: 'OMP2004', quantity: 14, dispensedBy: 'Dr. Carlos Souza', dispensedById: 2, note: 'Gastrite leve. Uso 30 min antes do café da manhã.' },
  { id: 29, date: '2024-06-06', time: '14:45', patientId: 9,  patientName: 'Bruno Nascimento', medicineId: 2,  medicineName: 'Ibuprofen',    medicineDosage: 400,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'IBU4002', quantity: 10, dispensedBy: 'João Ferreira',    dispensedById: 4, note: 'Dor de ouvido leve. Uso se necessário por 5 dias.' },
  { id: 30, date: '2024-06-06', time: '15:30', patientId: 4,  patientName: 'Juliana Mendes',   medicineId: 9,  medicineName: 'Azithromycin', medicineDosage: 500,  medicineUnit: 'mg', therapeuticForm: 'comprimido', batchNumber: 'AZI5009', quantity: 5,  dispensedBy: 'João Ferreira',    dispensedById: 4, note: 'Infecção de pele. 500mg/dia por 5 dias conforme prescrição.' },
]

// ─────────────────────────────────────────────────────────────
//  SETTINGS (per-user preferences — keyed by userId)
// ─────────────────────────────────────────────────────────────
const defaultPreferences = {
  notifications: {
    lowStockAlerts:  true,
    userLoginAlerts: false,
    emailDigest:     false,
  },
}

module.exports = { users, inventory, patients, dispensing, defaultPreferences }
