export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  imageUrl?: string;
  experience?: number;
  age?: number;
  rating?: number;
  fees?: number;
}

export const doctorsData: Doctor[] = [
  // Woodlands Hospital
  { id: 'd1', name: 'Dr. Ranjit Chakraborti', specialization: 'Obstetrics & Gynaecology', hospital: 'Woodlands Hospital' },
  { id: 'd2', name: 'Dr. Karmabir Chakravartty', specialization: 'Gastroenterology', hospital: 'Woodlands Hospital' },
  { id: 'd3', name: 'Dr. Santanu Bannerjee', specialization: 'ENT', hospital: 'Woodlands Hospital' },
  { id: 'd4', name: 'Dr. Biswajit Ghosh Dastidar', specialization: 'General Medicine', hospital: 'Woodlands Hospital' },
  { id: 'd5', name: 'Dr. Bhabatosh Biswas', specialization: 'CTVS (Cardiothoracic Surgery)', hospital: 'Woodlands Hospital' },
  { id: 'd6', name: 'Dr. Sunil Baran Roy', specialization: 'Cardiology', hospital: 'Woodlands Hospital' },
  { id: 'd7', name: 'Dr. Lalit Kumar Agarwal', specialization: 'Nephrology', hospital: 'Woodlands Hospital' },
  { id: 'd8', name: 'Dr. Kalyan Bose', specialization: 'Gastroenterology', hospital: 'Woodlands Hospital' },
  { id: 'd9', name: 'Dr. Pinaki Banerjee', specialization: 'General & Laparoscopic Surgery', hospital: 'Woodlands Hospital' },
  { id: 'd10', name: 'Dr. Abhirup Maulik', specialization: 'Orthopaedics & Joint Replacement', hospital: 'Woodlands Hospital' },
  { id: 'd11', name: 'Dr. Jayanta Basu', specialization: 'Nephrology', hospital: 'Woodlands Hospital' },
  { id: 'd12', name: 'Dr. Kusagradhi Ghosh', specialization: 'Obstetrics & Gynaecology', hospital: 'Woodlands Hospital' },
  { id: 'd13', name: 'Dr. Prasun Kumar Mitra', specialization: 'Critical Care & Non-Invasive Cardiology', hospital: 'Woodlands Hospital' },
  { id: 'd14', name: 'Dr. Darius R Anklesaria', specialization: 'General & Laparoscopic Surgery', hospital: 'Woodlands Hospital' },
  { id: 'd15', name: 'Dr. Soumyajit Pal', specialization: 'Attending Consultant (Fibroid Uterus)', hospital: 'Woodlands Hospital' },
  { id: 'd16', name: 'Dr. Soma Dutta', specialization: 'Consultant (PCOD)', hospital: 'Woodlands Hospital' },

  // Apollo Multispeciality Hospitals, EM Bypass
  { id: 'd17', name: 'Dr. Vishal Jalan', specialization: 'Urology', hospital: 'Apollo Multispeciality Hospitals, EM Bypass' },
  { id: 'd18', name: 'Dr. Amvrin Chatterjee', specialization: 'Urology', hospital: 'Apollo Multispeciality Hospitals, EM Bypass' },
  { id: 'd19', name: 'Dr. Saujatya', specialization: 'Urology', hospital: 'Apollo Multispeciality Hospitals, EM Bypass' },

  // Apollo Gleneagles Hospital
  { id: 'd20', name: 'Dr. A K Bardhan', specialization: 'Medicine', hospital: 'Apollo Gleneagles Hospital' },
  { id: 'd21', name: 'Dr. Aftab Khan', specialization: 'Cardiology', hospital: 'Apollo Gleneagles Hospital' },
  { id: 'd22', name: 'Dr. Aritra Konar', specialization: 'Cardiology', hospital: 'Apollo Gleneagles Hospital' },
  { id: 'd23', name: 'Dr. Mahesh Goenka', specialization: 'Medical Gastroenterology', hospital: 'Apollo Gleneagles Hospital' },
  { id: 'd24', name: 'Dr. V V Lakshiminarayanan', specialization: 'Nephrology', hospital: 'Apollo Gleneagles Hospital' },
  { id: 'd25', name: 'Dr. S N Singh', specialization: 'Neurosurgery', hospital: 'Apollo Gleneagles Hospital' },

  // Desun Hospital
  { id: 'd26', name: 'Dr. Sreya Mallik', specialization: 'General Physician', hospital: 'Desun Hospital' }, // Missing spec given as '-' 
  { id: 'd27', name: 'Dr. Mohit Kharbanda', specialization: 'General Physician', hospital: 'Desun Hospital' }, // Missing spec given as '-' 
  { id: 'd28', name: 'Dr. Sunil Baran Das Chakraborty', specialization: 'General Physician', hospital: 'Desun Hospital' }, // Missing spec given as '-' 
  { id: 'd29', name: 'Dr. Sanjib Kumar Patra', specialization: 'General Physician', hospital: 'Desun Hospital' }, // Missing spec given as '-' 
  { id: 'd30', name: 'Dr. Amitabha Saha', specialization: 'General Physician', hospital: 'Desun Hospital' }, // Missing spec given as '-' 

  // Manipal Hospitals (Dhakuria)
  { id: 'd31', name: 'Dr. Aarti Sarda', specialization: 'Dermatologist', hospital: 'Manipal Hospitals (Dhakuria)' },
  { id: 'd32', name: 'Dr. Abhirup Moulik', specialization: 'Orthopaedic Surgeon', hospital: 'Manipal Hospitals (Dhakuria)' },
  { id: 'd33', name: 'Dr. Aditya Kanoi', specialization: 'Plastic Surgeon', hospital: 'Manipal Hospitals (Dhakuria)' },
  { id: 'd34', name: 'Dr. Amit Bikram Das', specialization: 'Paediatrician', hospital: 'Manipal Hospitals (Dhakuria)' },
  { id: 'd35', name: 'Dr. Amitabha Ghosh', specialization: 'General Surgeon', hospital: 'Manipal Hospitals (Dhakuria)' },
  { id: 'd36', name: 'Dr. Amitabha Roy Choudhury', specialization: 'ENT Surgeon', hospital: 'Manipal Hospitals (Dhakuria)' },
  { id: 'd37', name: 'Dr. Angshuman Goswami', specialization: 'Ophthalmologist', hospital: 'Manipal Hospitals (Dhakuria)' },
  { id: 'd38', name: 'Dr. Anirban Chatterjee', specialization: 'Vascular Surgeon', hospital: 'Manipal Hospitals (Dhakuria)' },

  // AMRI Hospital Mukundapur
  { id: 'd39', name: 'Dr. Amit Ray', specialization: 'Paediatrics', hospital: 'AMRI Hospital Mukundapur' },
  { id: 'd40', name: 'Dr. Utpal Chaudhuri', specialization: 'Haematology', hospital: 'AMRI Hospital Mukundapur' },
  { id: 'd41', name: 'Dr. Atanu Kumar Jana', specialization: 'Neonatology', hospital: 'AMRI Hospital Mukundapur' },

  // AMRI Medical Centre Southern Avenue
  { id: 'd42', name: 'Dr. Piya Ray', specialization: 'Obstetrics & Gynecology', hospital: 'AMRI Medical Centre Southern Avenue' },
  { id: 'd43', name: 'Dr. Amitabha Roy Chowdhury', specialization: 'ENT', hospital: 'AMRI Medical Centre Southern Avenue' },
  { id: 'd44', name: 'Dr. Dipankar Dutta', specialization: 'ENT', hospital: 'AMRI Medical Centre Southern Avenue' },
  { id: 'd45', name: 'Dr. Sekhar Chakrabarty', specialization: 'ENT', hospital: 'AMRI Medical Centre Southern Avenue' },
  { id: 'd46', name: 'Dr. Kabita Chatterjee', specialization: 'Ophthalmology', hospital: 'AMRI Medical Centre Southern Avenue' },

  // CMRI CK Birla Hospital, New Alipore
  { id: 'd47', name: 'Dr. Partha Sarathi Nandi', specialization: 'General Surgery', hospital: 'CMRI CK Birla Hospital, New Alipore' },
  { id: 'd48', name: 'Dr. Sitansu Sekhar Nandi', specialization: 'ENT', hospital: 'CMRI CK Birla Hospital, New Alipore' },
  { id: 'd49', name: 'Dr. Partha Pratim Bose', specialization: 'Medical Gastroenterology', hospital: 'CMRI CK Birla Hospital, New Alipore' },
  { id: 'd50', name: 'Dr. Abhishek Bhartia', specialization: 'General Surgery', hospital: 'CMRI CK Birla Hospital, New Alipore' },
  { id: 'd51', name: 'Dr. Abhra Chandra Chowdhury', specialization: 'Rheumatology', hospital: 'CMRI CK Birla Hospital, New Alipore' },
  { id: 'd52', name: 'Dr. Ajay Agarwal', specialization: 'Neurosurgery', hospital: 'CMRI CK Birla Hospital, New Alipore' },
  { id: 'd53', name: 'Dr. Ananda Mandal', specialization: 'Orthopaedic Surgery', hospital: 'CMRI CK Birla Hospital, New Alipore' },
  { id: 'd54', name: 'Dr. Anindita Bhar', specialization: 'General Surgery', hospital: 'CMRI CK Birla Hospital, New Alipore' },

  // Peerless Hospital
  { id: 'd55', name: 'Dr. Dhananjay Basak', specialization: 'Paediatric & Neonatal Surgery', hospital: 'Peerless Hospital' },
  { id: 'd56', name: 'Dr. Anjan Lal Dutta', specialization: 'Cardiology', hospital: 'Peerless Hospital' },

  // Fortis Medical Centre Kolkata
  { id: 'd57', name: 'Dr. Amit Roy', specialization: 'Oral & Maxillofacial Surgery', hospital: 'Fortis Medical Centre Kolkata' },
  { id: 'd58', name: 'Dr. A R Banerjee', specialization: 'Ophthalmology', hospital: 'Fortis Medical Centre Kolkata' },
  { id: 'd59', name: 'Dr. Naheed F Khan', specialization: 'Obstetrics & Gynaecology', hospital: 'Fortis Medical Centre Kolkata' },
  { id: 'd60', name: 'Dr. Asit Ranjan Banerjee', specialization: 'Ophthalmology', hospital: 'Fortis Medical Centre Kolkata' },
  { id: 'd61', name: 'Dr. Jnanabrata Roy Chowdhury', specialization: 'ENT', hospital: 'Fortis Medical Centre Kolkata' },

  // SH Binayak Hospital (North Kolkata)
  { id: 'd62', name: 'Dr. Tanmoy Kumar Mandal', specialization: 'Medical Oncology (MD, DM Medical Oncology)', hospital: 'SH Binayak Hospital (North Kolkata)' },
  { id: 'd63', name: 'Dr. Soumen Das', specialization: 'Surgical Oncology (MS, FACS US, MRCS Edin, FRCS Glasgow)', hospital: 'SH Binayak Hospital (North Kolkata)' },
  { id: 'd64', name: 'Dr. Anowar Ali Mallick', specialization: 'Surgical Oncology (MBBS, MS General Surgery, FMAS)', hospital: 'SH Binayak Hospital (North Kolkata)' },
  { id: 'd65', name: 'Dr. Sukhamoy Barik', specialization: 'Gynaecology & Obstetrics (MBBS Cal, MS Gyne & Obs, FMAS)', hospital: 'SH Binayak Hospital (North Kolkata)' },
  { id: 'd66', name: 'Dr. T.K. Dey', specialization: 'Gynaecology & Obstetrics (DGO, MD G&O)', hospital: 'SH Binayak Hospital (North Kolkata)' },
  { id: 'd67', name: 'Dr. Debjoy Sau', specialization: 'Gastroenterology (MD, DM Gastroenterology)', hospital: 'SH Binayak Hospital (North Kolkata)' },

  // Zenith Super Specialist Hospital, Belghoria, Kolkata
  { id: 'd68', name: 'Dr. Anirban Sarkar', specialization: 'Pulmonologist', hospital: 'Zenith Super Specialist Hospital', fees: 700 },
  { id: 'd69', name: 'Dr. Arindam Ray', specialization: 'Endocrinologist', hospital: 'Zenith Super Specialist Hospital', fees: 900 },
  { id: 'd70', name: 'Dr. Atul Vajpeyi', specialization: 'Neuro Surgeon', hospital: 'Zenith Super Specialist Hospital', fees: 1300 },
  { id: 'd71', name: 'Dr. Binay Guchhait', specialization: 'General Physician', hospital: 'Zenith Super Specialist Hospital', fees: 500 },
  { id: 'd72', name: 'Dr. Debjoy Sau', specialization: 'Gastroenterologist', hospital: 'Zenith Super Specialist Hospital', fees: 800 },
  { id: 'd73', name: 'Dr. Indranil Ghosh Dastidar', specialization: 'General Physician', hospital: 'Zenith Super Specialist Hospital', fees: 800 },
  { id: 'd74', name: 'Dr. Manas Sen', specialization: 'Dermatologist', hospital: 'Zenith Super Specialist Hospital', fees: 900 },
  { id: 'd75', name: 'Dr. Pinaki Mukhopadhyay', specialization: 'Nephrologist', hospital: 'Zenith Super Specialist Hospital', fees: 1000 },
  { id: 'd76', name: 'Dr. Rajarshi Neogi', specialization: 'Psychiatrist', hospital: 'Zenith Super Specialist Hospital', fees: 1100 },
  { id: 'd77', name: 'Dr. Rajendra Pandey', specialization: 'Nephrologist', hospital: 'Zenith Super Specialist Hospital', fees: 1600 },
  { id: 'd78', name: 'Dr. Debmalya Bhattacharyya', specialization: 'Haematologist', hospital: 'Zenith Super Specialist Hospital', fees: 1200 },
  { id: 'd79', name: 'Dr. Kaushik Saha', specialization: 'Pulmonologist', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd80', name: 'Dr. Arghya Chattopadhyay', specialization: 'Gastroenterologist', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd81', name: 'Dr. Uday Shankar Roy', specialization: 'ENT Specialist', hospital: 'Zenith Super Specialist Hospital', fees: 600 },
  { id: 'd82', name: 'Dr. Kuntal Bhaumik', specialization: 'General Surgeon', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd83', name: 'Dr. Prasenjit Das', specialization: 'General Surgeon', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd84', name: 'Dr. K.K. (Ex-Major)', specialization: 'General Surgeon', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd85', name: 'Dr. Samir Ranjan', specialization: 'General Surgeon', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd86', name: 'Dr. Subhrajeet Ganguly', specialization: 'General Surgeon', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd87', name: 'Dr. Tapan Kumar Kundu', specialization: 'Gynaecologist & Obstetrician', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd88', name: 'Dr. Arindam Dutta', specialization: 'Urologist', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd89', name: 'Dr. Shyamal Sett', specialization: 'General Physician', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd90', name: 'Dr. Suparna Sen', specialization: 'General Physician', hospital: 'Zenith Super Specialist Hospital' },
  { id: 'd91', name: 'Dr. Sabyasachi Chakraborty', specialization: 'Director', hospital: 'Zenith Super Specialist Hospital' },

  // Midland Nursing Home (Midland Hospital), Belgharia
  { id: 'd92', name: 'Dr. Abhijit Sarkar', specialization: 'General Physician', hospital: 'Midland Nursing Home', experience: 34, fees: 300 },
  { id: 'd93', name: 'Dr. S.K. Mallick', specialization: 'Orthopaedic Surgeon', hospital: 'Midland Nursing Home', experience: 13, fees: 400 },
  { id: 'd94', name: 'Dr. Santanu Sarkar', specialization: 'General Surgeon / Laparoscopic Surgeon', hospital: 'Midland Nursing Home', experience: 19, fees: 500 },
  { id: 'd95', name: 'Dr. Kaushik Saha', specialization: 'Pulmonologist', hospital: 'Midland Nursing Home', experience: 22, fees: 500 },

  // Sahid Khudiram Bose Hospital, Belghoria
  { id: 'd96', name: 'Dr. Avik Karak', specialization: 'Cardiologist', hospital: 'Sahid Khudiram Bose Hospital', fees: 800 },
  { id: 'd97', name: 'Dr. Agnibha Dutta', specialization: 'Gastroenterologist', hospital: 'Sahid Khudiram Bose Hospital', fees: 600 },
  { id: 'd98', name: 'Dr. Aparna Karmakar', specialization: 'Gynaecologist', hospital: 'Sahid Khudiram Bose Hospital', fees: 500 },
  { id: 'd99', name: 'Dr. S.P. Upadhyay', specialization: 'Pulmonologist / Chest Medicine', hospital: 'Sahid Khudiram Bose Hospital', fees: 600 },
  { id: 'd100', name: 'Dr. Sumanta Sarkar', specialization: 'Neurologist', hospital: 'Sahid Khudiram Bose Hospital', fees: 800 },
  { id: 'd101', name: 'Dr. Koushik Saha', specialization: 'Chest Medicine & Pulmonologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd102', name: 'Dr. S. Sarkar', specialization: 'Neurologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd103', name: 'Dr. Rajib Mondal', specialization: 'Nephrologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd104', name: 'Dr. Kanai Lal Karmakar', specialization: 'Nephrologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd105', name: 'Dr. Ashutosh Mukherjee', specialization: 'Internal Medicine / Radiologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd106', name: 'Dr. P.P. Ghosh', specialization: 'Internal Medicine', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd107', name: 'Dr. Anindya Goswami', specialization: 'Orthopaedic Surgeon', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd108', name: 'Dr. Abhisek Chakraborty', specialization: 'Orthopaedic Surgeon', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd109', name: 'Dr. Sharmishta Banerjee', specialization: 'Gynaecologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd110', name: 'Dr. Joydeep Mondal', specialization: 'General Surgeon', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd111', name: 'Dr. Sutapa Das', specialization: 'Diabetologist & Endocrinologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd112', name: 'Dr. Milan Chakraborty', specialization: 'Internal Medicine', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd113', name: 'Dr. Abhishek Ghosh', specialization: 'Dental Surgeon / Laser Dentist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd114', name: 'Dr. Abhijit Mukherjee', specialization: 'Radiologist / Sonologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd115', name: 'Dr. A.K. Das', specialization: 'Internal Medicine', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd116', name: 'Dr. Gaurab Ranjan Chaudhuri', specialization: 'Plastic Surgeon', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd117', name: 'Dr. Arnab Dutta', specialization: 'Cardiologist', hospital: 'Sahid Khudiram Bose Hospital' },
  { id: 'd118', name: 'Dr. Arindam Dutta', specialization: 'Urologist', hospital: 'Sahid Khudiram Bose Hospital' },

  // Orbis Eye and Dental Care Centre, Belghoria
  { id: 'd119', name: 'Dr. Samaresh Ponda', specialization: 'Ophthalmologist / Eye Specialist', hospital: 'Orbis Eye and Dental Care Centre' },
  { id: 'd120', name: 'Dr. Archisman Ponda', specialization: 'Ophthalmologist / Eye Specialist', hospital: 'Orbis Eye and Dental Care Centre' },

  // College of Medicine & Sagore Dutta Hospital, Kamarhati
  { id: 'd121', name: 'Dr. Debabrata Maitra', specialization: 'Radiology', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 29, rating: 4.8 },
  { id: 'd122', name: 'Dr. Tapas Kumar Das', specialization: 'Radiation Oncology (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 29, rating: 4.8 },
  { id: 'd123', name: 'Dr. Joydip Paul', specialization: 'Obstetrics & Gynaecology', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 28, rating: 4.8 },
  { id: 'd124', name: 'Dr. Nilay Kanti Das', specialization: 'Dermatologist', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 27, rating: 4.8 },
  { id: 'd125', name: 'Dr. Arunima Gupta', specialization: 'Radiation Oncologist', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 26, rating: 4.8 },
  { id: 'd126', name: 'Dr. Chaitiparna Das', specialization: 'Radiologist', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 25, rating: 4.8 },
  { id: 'd127', name: 'Dr. Pabitra Das', specialization: 'Radiation Oncologist', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 24, rating: 4.8 },
  { id: 'd128', name: 'Dr. Arnab Sarkar', specialization: 'Psychiatrist / Psychologist', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 23, rating: 4.8 },
  { id: 'd129', name: 'Dr. Prabir Kumar Bala', specialization: 'Orthopedic Surgeon', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 21, rating: 4.8 },
  { id: 'd130', name: 'Dr. Anindya Sundar Mukhopadhyay', specialization: 'Orthopedic Surgeon', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 20, rating: 4.8 },
  { id: 'd131', name: 'Dr. Indranil Sen', specialization: 'ENT Specialist (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 20, rating: 4.8 },
  { id: 'd132', name: 'Dr. Partha Chattopadhyay', specialization: 'Internal Medicine (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 20, rating: 4.8 },
  { id: 'd133', name: 'Dr. Krishna Sen', specialization: 'Internal Medicine (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 20, rating: 4.8 },
  { id: 'd134', name: 'Dr. Sanjib Dutta', specialization: 'Obstetrician & Gynaecologist', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 20, rating: 4.8 },
  { id: 'd135', name: 'Dr. Chinmay Kar', specialization: 'Dermatologist', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 20, rating: 4.8 },
  { id: 'd136', name: 'Dr. Anil Kumar Dubey', specialization: 'Internal Medicine (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital', experience: 20, rating: 4.8 },
  { id: 'd137', name: 'Dr. Asis Ghosal', specialization: 'Anatomy (HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd138', name: 'Dr. Parthapratim Pradhan', specialization: 'Anatomy (Principal & Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd139', name: 'Dr. Indranil Chakraborty', specialization: 'Biochemistry (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd140', name: 'Dr. Madan Gopal Debnath', specialization: 'Physiology (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd141', name: 'Dr. Dipta Kanti Mukhopadhyay', specialization: 'Community Medicine (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd142', name: 'Dr. Aditi Chowdhury', specialization: 'Community Medicine (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd143', name: 'Dr. Tarun Kumar Sarkar', specialization: 'Community Medicine (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd144', name: 'Dr. Achintya Biswas', specialization: 'Pathology (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd145', name: 'Dr. Sayan Biswas', specialization: 'Pathology (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd146', name: 'Dr. Projjal Chakravarty', specialization: 'Pathology (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd147', name: 'Dr. Supreeti Biswas Mondal', specialization: 'Pharmacology (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd148', name: 'Dr. Prithwijit Banerjee', specialization: 'Pharmacology (Assoc. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd149', name: 'Dr. Sudip Barua', specialization: 'Microbiology (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd150', name: 'Dr. Joydeep Das', specialization: 'Microbiology (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd151', name: 'Dr. Jyotirmay Pal', specialization: 'General Medicine (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd152', name: 'Dr. Sisir Chakraborty', specialization: 'General Medicine (Assoc. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd153', name: 'Dr. Jayanti Ray', specialization: 'General Medicine (Assoc. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd154', name: 'Dr. Shivesh Shanker Sahai', specialization: 'General Medicine (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd155', name: 'Dr. Durbadol Mahanta', specialization: 'General Medicine (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd156', name: 'Dr. Diptak Bhowmick', specialization: 'General Medicine (Asst. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd157', name: 'Dr. Devendra Gupta', specialization: 'Anaesthesiology (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd158', name: 'Dr. Mrinmoy Roy', specialization: 'Anaesthesiology (Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd159', name: 'Dr. Prosanto Kumar Bhattacharyya', specialization: 'Radiology (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd160', name: 'Dr. Kakali Sinha Karmakar', specialization: 'Obstetrics & Gynaecology (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd161', name: 'Dr. Kaberi Bhattacharyya', specialization: 'Psychiatry (Professor & HoD)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd162', name: 'Dr. Subhashis Mukherjee', specialization: 'Respiratory Medicine (Assoc. Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },
  { id: 'd163', name: 'Dr. Sujay Mistri', specialization: 'Medical Superintendent (MSVP & Professor)', hospital: 'College of Medicine & Sagore Dutta Hospital' },

  // ESI Hospital Maniktala
  { id: 'd164', name: 'Dr. Labony Banerjee', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd165', name: 'Dr. Sanghamitra Chakrabarty', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd166', name: 'Dr. Prasanta Kumar Paul', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd167', name: 'Dr. Sitesh Dasgupta', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd168', name: 'Dr. Nirmalya Chakraborty', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd169', name: 'Dr. Pijush Kanti Banerjee', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd170', name: 'Dr. Kakali Mandal', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd171', name: 'Dr. Subhra Basu', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd172', name: 'Dr. Snigdha Mukhopadhyay', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd173', name: 'Dr. Karna Subha Mondal', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd174', name: 'Dr. Niladrisekhar Dutta', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd175', name: 'Dr. Dipanjan Mukherjee', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd176', name: 'Dr. Sayan Mishra', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd177', name: 'Dr. Sisir Das', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd178', name: 'Dr. Sayantani Dan', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd179', name: 'Dr. Aditya Satpati', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd180', name: 'Dr. Tajdar Asrar', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd181', name: 'Dr. Subhasis Guha', specialization: 'Surgery Department', hospital: 'ESI Hospital Maniktala' },
  { id: 'd182', name: 'Dr. Shyamal Kanti Bala', specialization: 'Surgery Department', hospital: 'ESI Hospital Maniktala' },
  { id: 'd183', name: 'Dr. Sandip Kr. De', specialization: 'Surgery Department', hospital: 'ESI Hospital Maniktala' },
  { id: 'd184', name: 'Dr. Mesbahul Islam', specialization: 'Surgery Department', hospital: 'ESI Hospital Maniktala' },
  { id: 'd185', name: 'Dr. Sujoy Ray', specialization: 'Surgery Department', hospital: 'ESI Hospital Maniktala' },
  { id: 'd186', name: 'Dr. Susanta Kr. Das', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd187', name: 'Dr. Lagnajita Paria', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd188', name: 'Dr. Smita Ghosh (Dey)', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd189', name: 'Dr. Subhra Ketan Chakraborty', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd190', name: 'Dr. Mahuya Mukhopadhaya', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd191', name: 'Dr. Arpan Chatterjee', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd192', name: 'Dr. Rajib Gon Chowdhury', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd193', name: 'Dr. Arpita Das', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd194', name: 'Dr. Parijat Sanyal', specialization: 'Gynecology & Obstetrics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd195', name: 'Dr. Sanjib De', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd196', name: 'Dr. Prasun Banerjee', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd197', name: 'Dr. Tanay Kundu', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd198', name: 'Dr. Darpanarayan Datta', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd199', name: 'Dr. Kaushik Chatterjee', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd200', name: 'Dr. Malabika Roy Chowdhury', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd201', name: 'Dr. Anirban Ash', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd202', name: 'Dr. Mridul Kanti Saha', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd203', name: 'Dr. Santanu Ghosal', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd204', name: 'Dr. Bylapudi Sireesha', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd205', name: 'Dr. Satyabrata Sarkar', specialization: 'Cardiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd206', name: 'Dr. Soumaya Kanti Sen', specialization: 'Ophthalmology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd207', name: 'Dr. Kakali Sen', specialization: 'Ophthalmology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd208', name: 'Dr. Kishore Biswas', specialization: 'ENT', hospital: 'ESI Hospital Maniktala' },
  { id: 'd209', name: 'Dr. Pragna Paramita Chattaraj', specialization: 'ENT', hospital: 'ESI Hospital Maniktala' },
  { id: 'd210', name: 'Dr. Jayanta Dutta', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd211', name: 'Dr. Piyali Sarkar', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd212', name: 'Dr. Sandip Kr. Mukhopadhyay', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd213', name: 'Dr. Bappaditya Biswas', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd214', name: 'Dr. Hriday Ranjan Das', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd215', name: 'Dr. Ronotosh Das', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd216', name: 'Dr. Gora Dutta', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd217', name: 'Dr. Sayantan Manna', specialization: 'Neurology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd218', name: 'Dr. Sourav Chowdhury', specialization: 'Dermatology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd219', name: 'Dr. Subhra Chatterjee', specialization: 'Orthopedics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd220', name: 'Dr. Subir P. Biswas', specialization: 'Orthopedics', hospital: 'ESI Hospital Maniktala' },
  { id: 'd221', name: 'Dr. Indrani Chatterjee', specialization: 'Psychiatry', hospital: 'ESI Hospital Maniktala' },
  { id: 'd222', name: 'Dr. Pradip Chowdhury', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd223', name: 'Dr. Punit Goenka', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd224', name: 'Dr. Sovana Houqe', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd225', name: 'Dr. Priya Dugar', specialization: 'Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd226', name: 'Dr. Wasim Raja', specialization: 'Dermatologist', hospital: 'ESI Hospital Maniktala' },
  { id: 'd227', name: 'Dr. Sayak Roy', specialization: 'Urology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd228', name: 'Dr. Ruma De', specialization: 'Hematology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd229', name: 'Dr. Simontini Patra', specialization: 'Hematology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd230', name: 'Dr. Sanchari (De) Biswas', specialization: 'Hematology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd231', name: 'Dr. Sukanta Bhattacharjee', specialization: 'Hematology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd232', name: 'Dr. Murshed Alam', specialization: 'Radiology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd233', name: 'Dr. Jayanta Chandra', specialization: 'Pathology', hospital: 'ESI Hospital Maniktala' },
  { id: 'd234', name: 'Dr. Anindhya Sundar Ganguly', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd235', name: 'Dr. Snehanshu Dholey', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd236', name: 'Dr. Deeya Chowdhury', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd237', name: 'Dr. Poulami Biswas', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd238', name: 'Dr. Oindrila Das', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd239', name: 'Dr. Anam Fatima', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd240', name: 'Dr. Dharitri Mukherjee', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },
  { id: 'd241', name: 'Dr. Khizra Aiman', specialization: 'Emergency Medicine', hospital: 'ESI Hospital Maniktala' },

  // Sealdah ESI Hospital
  { id: 'd242', name: 'Dr. Sudeshna Sil', specialization: 'M.O (Spl.)', hospital: 'Sealdah ESI Hospital' },
  { id: 'd243', name: 'Dr. Shashwati Bala', specialization: 'M.O (Spl.)', hospital: 'Sealdah ESI Hospital' },
  { id: 'd244', name: 'Dr. Partha Sarathi', specialization: 'M.O (Spl.)', hospital: 'Sealdah ESI Hospital' },

  // Nayandeep Eye Care LLP
  { id: 'd245', name: 'Dr. Subhratanu Chakrabarty', specialization: 'Ophthalmologist / Eye Specialist', hospital: 'Nayandeep Eye Care LLP', experience: 20 },

  // Paradise Nursing Home
  { id: 'd246', name: 'Saheb Pal', specialization: 'Dialysis Technician', hospital: 'Paradise Nursing Home' },
].map((doc: Doctor) => ({
  ...doc,
  // Add realistic mock data if not already present
  experience: doc.experience || Math.floor(Math.random() * 25) + 5, // 5 to 30 years
  age: doc.age || Math.floor(Math.random() * 35) + 30, // 30 to 65 years
  rating: doc.rating || Number((Math.random() * 1.5 + 3.5).toFixed(1)), // 3.5 to 5.0
  fees: doc.fees || (Math.floor(Math.random() * 15) + 5) * 100, // 500 to 2000
}));
