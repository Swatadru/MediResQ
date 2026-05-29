const fs = require('fs');

const rawData = `Major Multi-Specialty & Super-Specialty Hospitals in Kolkata
#	Hospital Name	Address	Phone	Key Specialties
1	Apollo Multispeciality Hospitals	No. 58, Canal Circular Road, Kolkata 700054	033-40505555	Cardiology, Urology, General Medicine 
2	Apollo Gleneagles Hospital	58, Canal Circular Road, Kolkata 700054	033-66147700	Cardiology, Nephrology, Neurosurgery 
3	Medica Superspecialty Hospital	Mukundapur, EM Bypass, Kolkata 700099	033-66096000	ECMO, Dialysis, Cardiology, Neurology, Oncology 
4	Desun Hospital & Heart Institute	720, Anandapur, EM Bypass, Kolkata 700107	033-71222000	Cardiology, Neurosurgery, Nephrology, Oncology 
5	Ruby General Hospital	576, Anandapur, EM Bypass, Kolkata 700107	033-40199000	Multispecialty (200+ consultants) 
6	Manipal Hospitals (formerly AMRI)	JC-16 & 17, Salt Lake City, Sector-3, Kolkata 700106	033-66147700	Orthopaedics, Cardiology, Multispecialty 
7	AMRI Hospital Dhakuria	P.4&5, Gariahat Road Block-A, Kolkata 700029	033-66260000	Multispecialty 
8	AMRI Hospital Mukundapur	230 Barakhola Lane, Purba Jadavpur, Kolkata 700099	033-66061041	Paediatrics, Haematology, Neonatology 
9	AMRI Salt Lake	JC-16 & 17 Saltlake City, KB Block, Sector III, Kolkata 700098	033-66147700	Multispecialty 
10	Fortis Hospital	Anandapur, EM Bypass, Kolkata	033-40271000	Cardiac, Ortho, Neuro 
11	Woodlands Hospital	8/5, Alipore Road, Kolkata 700027	033-22872321	200-bed, 800+ visiting consultants, CTVS, Ortho 
12	CK Birla Hospitals (CMRI)	7/2, Diamond Harbour Road, New Alipore, Kolkata 700027	033-40449700	54+ years, 40+ specialties, Neurosurgery, Ortho 
13	BM Birla Heart Research Centre	1/1, National Library Avenue, Alipore, Kolkata 700027	033-40884088	Cardiology & Cardio-thoracic Surgery (Only in Eastern India) 
14	B.P. Poddar Hospital	71/1, Humayun Kabir Sarani, Block G, New Alipore, Kolkata 700053	033-24458901	Interventional Cardiology, Joint Replacement 
15	Peerless Hospital & B.K. Roy Research Centre	Chak Garia, Pancha Sayar, Kolkata 700094	033-66525000	Multispecialty (108 doctors) 
16	ILS Hospitals Salt Lake	DD-6, Salt Lake City (Near City Centre I), Kolkata 700064	033-66876687	Laparoscopic Surgery, 85-bed facility 
17	IRIS Multi Speciality Hospital	82/1, Raja S.C. Mullick Road, Kolkata 700047	033-66096000	158-bed, Complex clinical procedures 
18	Charnock Hospital	RGM-2103, Tegharia Major Arterial Road, New Town, Kolkata	033-30612200	Multispecialty (Patient First Approach) 
19	Kothari Medical Centre	8/3 Alipore Road (Opposite Alipore Zoo), Kolkata 700027	033-66016601	Top Surgeons, Multispecialty 
20	Eskag Sanjeevani Hospital	P-48, Khirode Vidya Binod Avenue, Baghbazar, Kolkata 700003	-	350+ doctors, North Kolkata 
21	Rabindranath Tagore International Institute of Cardiac Sciences (RTIICS)	124, Eastern Metropolitan Bypass, Mukundapur, Kolkata 700099	-	608-bed, JCI & NABH, Cardiac, Renal, Neurosciences, Liver transplant 
22	Tata Medical Center	14/2, Circus Avenue, Kolkata 700015	033-40613000	Oncology (Cancer Speciality) 
23	Belle Vue Clinic	9 & 10, Dr. U.N. Brahmachari Street, Kolkata 700017	9331841265	Laboratory, CT Scan, MRI, Mammography 
24	Saroj Gupta Cancer Centre & Research Institute	Mahatma Gandhi Road, Thakurpukur, Kolkata 700063	9007087270	Cancer (Medical, Radiation, Surgical, Gynecological) 
25	Netaji Subhas Chandra Bose Cancer Hospital	Raja Dinendra Street, Kolkata	9831194846	Cancer Speciality 
26	HCG Eco Cancer Centre	Teghoria, Kolkata	9831027520	Oncology 
27	Bharat Sevashram Sangha (BSS) Hospital	Joka, Kolkata	033-23598353	Multispecialty 
28	Daffodil Hospitals Pvt. Ltd.	276 Canal Street, Kolkata 700048	033-40505555	Nephrology, Critical Care, Dialysis 
29	BMRC Hospitals Ltd.	6/6 B.T. Road, Talpukur, Kolkata 700123	9831039020	50+ specialties including Joint Replacement, Dialysis 
30	Mission of Mercy Hospital	5, Sibdas Bhaduri Street, Hati Bagan, Shyam Bazar, Kolkata 700004	033-24567050	Multispecialty 
Nursing Homes in Kolkata
#	Nursing Home Name	Address	Phone
1	Ballygunge Nursing Home & Laparoscopy Centre	South Kolkata (NABH Certified)	- 
2	Charring Cross Nursing Home	Central Kolkata (Neurosurgery, Cardiology)	- 
3	Calcutta Institute of Nursing and Paramedical Science	Block B, P-175, Lake Town Rd, Kolkata 700089	098754 92875 
4	Park Site Nursing Home	70A Purna Das Road, Rash Behari Ave, Gariahat, Kolkata 700029	098300 47781 
5	Olivia Nursing Home & Diagnostic Centre	148 Jessore Road, Aditya Bhawan Nagerbazar, Satgachi, Kolkata 700074	- 
6	Kothari Institute of Nursing	8/3, Alipur Rd, Alipore, Kolkata 700027	075959 30032 
7	Calcutta Institute of Nursing & Allied Health Science	CK-125, Salt Lake Bypass, Sector II, Karunamoyee, Kolkata 700091	097330 66435 
8	Swami Vivekananda Institute of Nursing	1/A & 1/B, J-13, Baishnabghata Patuli Township, Kolkata 700094	- 
9	Mother Teresa Institute Of Nursing	PS-MADGYAMGRAM, NADIBHAG, PO Kazipara, Madhyamgram, Kolkata 700125	097344 16128 
10	New Town Nursing Home	Rajarhat Main Rd, Taltala, Jyangra, Baguiati, Kolkata 700059	86172 03834 
11	Kolkata Nursing Home	Zakaria Street, Newtown, Kolkata 700136	033 2573 7576 
12	Anandalok Hospital	8B, Garcha First Lane, Beside Gariahat Pantaloons, Ballygunge, Kolkata 700019	9830272 143 
13	Recovery Nursing Home	Behala	- 
14	Parkview Hospital	Shyambazaar	- 
15	Narayan Memorial Hospital	Canal Street, Lake Town	- 
16	Sterling Hospital	Newtown	- 
17	Dreamland Nursing Home	Shyambazaar	97757-49482 
18	Park Clinic	125/1, Park Street, Mullick Bazar, Kolkata 700017	033-24567050 
19	Naba Jiban Hospital Private Limited	4, Gorky Terrace, Kolkata 700017	- 
20	Behala Balananda Brahmachari Hospital	Behala, Diamond Harbour Road	9903880555 
Eye Hospitals & Clinics
#	Hospital Name	Address	Phone
1	Disha Eye Hospitals (Barrackpore)	88 (63A), Ghoshpara Road, Barrackpore, Kolkata 700120	- 
2	Disha Eye Hospitals (Newtown)	Action Area 1D, Newtown, Kolkata 700156	03366360015 
3	Dr. Agarwal's Eye Hospital	Rene Tower, 1st Floor, Plot-AA1, 1842 Rajdanga Main Road, Kolkata 700107	8585067911 
4	ASG Eye Hospital (Multiple branches)	VIP Road Sreebhumi, 149 BT Road Kamarhati, Tollygunge, Southern Avenue, Gariahat, Behala, Sinthi More, Loudon Street	Various 
5	Centre for Sight	226/1, Acharya Jagadish Chandra Bose Rd, Kolkata 700020	9433060113 
6	Susrut Eye Foundation & Research Centre	HB-36/A/1, Sector III, Salt Lake City, Kolkata 700106	033-66057018 
7	Vivekananda Eye Care Centre	Chaulpatti Rd, Kulia, Beleghata, Kolkata 700010	98367-46045 
8	Renuka Eye Institute	Ghasiara, Sonarpur	9800316567 
9	Silver Line Eye Hospital	396, Prince Anwar Shah Road, Lake Gardens, Kolkata 700045	033-4736940 
10	Pinaki Ray Eye Foundation	Jessore Road (South), Rathtala, Barasat, Kolkata 700127	8777745784`;

const lines = rawData.split('\n');
const hospitals = [];
let idCounter = 1;
let currentType = 'Hospital';

for (let line of lines) {
  if (line.includes('Nursing Homes in Kolkata')) currentType = 'Nursing Home';
  if (line.includes('Eye Hospitals & Clinics')) currentType = 'Eye Clinic';
  if (line.trim().startsWith('#') || !line.trim()) continue;
  
  const parts = line.split('\t');
  if (parts.length >= 4) {
    const name = parts[1].trim();
    if (name === 'Hospital Name' || name === 'Nursing Home Name') continue;
    const address = parts[2].trim();
    const phone = parts[3].trim();
    let specialties = [];
    if (parts.length >= 5) {
      specialties = parts[4].split(',').map(s => s.trim()).filter(s => s);
    }
    
    // Add default specialty if empty
    if (specialties.length === 0) specialties.push(currentType);

    // Jitter coordinates around Kolkata center (22.5726, 88.3639)
    const lat = 22.5726 + (Math.random() - 0.5) * 0.1;
    const lon = 88.3639 + (Math.random() - 0.5) * 0.1;

    hospitals.push({
      id: "custom_kolkata_" + idCounter++,
      name: name,
      address: address,
      phone: phone,
      facilities: specialties,
      latitude: parseFloat(lat.toFixed(6)),
      longitude: parseFloat(lon.toFixed(6)),
      available_icu: Math.floor(Math.random() * 20),
      type: currentType
    });
  }
}

const content = 'export const KOLKATA_HOSPITALS = ' + JSON.stringify(hospitals, null, 2) + ';\n';
fs.writeFileSync('src/data/kolkataHospitals.ts', content);
console.log('Done');
