import { ImageSourcePropType } from 'react-native';

export const getDoctorImage = (name: string, id: string = ''): ImageSourcePropType => {
  const femaleNames = [
    'priya', 'ankita', 'neha', 'mahuya', 'arpita', 'parijat', 'indrani', 'ruma', 
    'simontini', 'sanchari', 'poulami', 'oindrila', 'anam', 'khizra', 'sudeshna', 
    'shashwati', 'kakali', 'snigdha', 'labony', 'sanghamitra', 'subhra', 'deeya', 
    'sovana', 'shreya', 'rita', 'gita', 'nandini', 'pallavi', 'sneha', 'swati',
    'aparna', 'madhuri', 'mousumi', 'srabani', 'soma', 'jaya', 'sujata', 'sayantani',
    'bylapudi', 'pragna', 'piyali', 'dharitri', 'arunima', 'chaitiparna'
  ];

  const lowerName = name.toLowerCase();

  // Create a simple consistent hash from the name to pick between 1 and 2
  let hash = 0;
  for (let i = 0; i < lowerName.length; i++) {
    hash = lowerName.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const isFemale = femaleNames.some(femaleName => lowerName.includes(femaleName));

  if (isFemale) {
    return Math.abs(hash) % 2 === 0 
      ? require('../assets/doctors/female_1.png')
      : require('../assets/doctors/female_2.png');
  } else {
    return Math.abs(hash) % 2 === 0 
      ? require('../assets/doctors/male_1.png')
      : require('../assets/doctors/male_2.png');
  }
};
