// Seed data so the app looks alive before a real database is connected.
// Each item follows the same shape the forms produce:
// { id, type, title, category, description, location, date, imageUrl,
//   contactName, contactBranch, contactRegNo, contactPhone }

export const CATEGORIES = [
  'Electronics',
  'Bags',
  'Accessories',
  'Documents',
  'Clothing',
  'Other',
]

const sampleItems = [
  {
    id: '1',
    type: 'lost',
    title: 'Black Leather Wallet',
    category: 'Bags',
    description:
      'Lost a black leather wallet, probably near the cafeteria or the main lawn. It has no cash but my cards and ID are inside. Really need it back.',
    location: 'Main Cafeteria',
    date: '2026-12-20',
    imageUrl:
      'https://images.pexels.com/photos/7085781/pexels-photo-7085781.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Rahul S.',
    contactBranch: 'CSE',
    contactRegNo: '22CS014',
    contactPhone: '+91 90000 00001',
  },
  {
    id: '2',
    type: 'found',
    title: 'White Wireless Earbuds',
    category: 'Electronics',
    description:
      'Found white wireless earbuds in their charging case on the second floor of the library, next to the window seats. Claim with a description of the case stickers.',
    location: 'Central Library',
    date: '2026-12-21',
    imageUrl:
      'https://images.pexels.com/photos/3921817/pexels-photo-3921817.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Priya M.',
    contactBranch: 'ECE',
    contactRegNo: '23EC028',
    contactPhone: '+91 90000 00002',
  },
  {
    id: '3',
    type: 'lost',
    title: 'Navy Blue Backpack',
    category: 'Bags',
    description:
      'Left my navy blue backpack with a laptop inside on a bench near the sports ground. Has a small keychain of a blue elephant on the main zip.',
    location: 'Sports Ground',
    date: '2026-12-19',
    imageUrl:
      'https://images.pexels.com/photos/5538594/pexels-photo-5538594.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Aditya K.',
    contactBranch: 'ME',
    contactRegNo: '22ME009',
    contactPhone: '+91 90000 00003',
  },
  {
    id: '4',
    type: 'found',
    title: 'Steel Water Bottle',
    category: 'Other',
    description:
      'A silver steel water bottle with a black cap was left in lecture hall B-204 after the afternoon class. No dents, looks almost new.',
    location: 'Lecture Hall B-204',
    date: '2026-12-21',
    imageUrl:
      'https://images.pexels.com/photos/7879977/pexels-photo-7879977.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Sneha T.',
    contactBranch: 'IT',
    contactRegNo: '23IT041',
    contactPhone: '+91 90000 00004',
  },
  {
    id: '5',
    type: 'found',
    title: 'Red Frame Eyeglasses',
    category: 'Accessories',
    description:
      'Found a pair of red-framed eyeglasses in a black hard case near the bus stop outside the main gate.',
    location: 'Main Gate Bus Stop',
    date: '2026-12-18',
    imageUrl:
      'https://images.pexels.com/photos/5202049/pexels-photo-5202049.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Vikram J.',
    contactBranch: 'EEE',
    contactRegNo: '22EE017',
    contactPhone: '+91 90000 00005',
  },
  {
    id: '6',
    type: 'lost',
    title: 'Student ID Card',
    category: 'Documents',
    description:
      'Lost my student ID card somewhere between the library and the chemistry block. Name starts with A, batch of 2024. It might be tucked inside a notebook.',
    location: 'Chemistry Block',
    date: '2026-12-17',
    imageUrl:
      'https://images.pexels.com/photos/6550173/pexels-photo-6550173.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Ananya R.',
    contactBranch: 'CSE',
    contactRegNo: '24CS032',
    contactPhone: '+91 90000 00006',
  },
  {
    id: '7',
    type: 'found',
    title: 'Bunch of Keys on a Keyring',
    category: 'Other',
    description:
      'Found three keys on a silver keyring in the parking area near gate 2. One key has a purple rubber cover.',
    location: 'Parking Gate 2',
    date: '2026-12-16',
    imageUrl:
      'https://images.pexels.com/photos/27522902/pexels-photo-27522902.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Karthik V.',
    contactBranch: 'CE',
    contactRegNo: '22CE023',
    contactPhone: '+91 90000 00007',
  },
  {
    id: '8',
    type: 'lost',
    title: 'Black Smartwatch',
    category: 'Electronics',
    description:
      'Misplaced my black smartwatch with a grey silicone strap, most likely in the gym or the locker room. It has a cracked screen protector in the corner.',
    location: 'Campus Gym',
    date: '2026-12-15',
    imageUrl:
      'https://images.pexels.com/photos/267391/pexels-photo-267391.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Meera D.',
    contactBranch: 'ECE',
    contactRegNo: '23EC012',
    contactPhone: '+91 90000 00008',
  },
  {
    id: '9',
    type: 'found',
    title: 'Paperback Novel',
    category: 'Documents',
    description:
      'Found a paperback novel left on a wooden bench in the garden behind the science block. No name written inside, but there is a small pressed flower on page 40.',
    location: 'Science Block Garden',
    date: '2026-12-14',
    imageUrl:
      'https://images.pexels.com/photos/40793927/pexels-photo-40793927.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Rohit P.',
    contactBranch: 'CSE',
    contactRegNo: '23CS055',
    contactPhone: '+91 90000 00009',
  },
  {
    id: '10',
    type: 'lost',
    title: 'Black Umbrella',
    category: 'Other',
    description:
      'Forgot my large black umbrella in the auto I took from the main gate. It has a curved wooden handle.',
    location: 'Main Gate',
    date: '2026-12-13',
    imageUrl:
      'https://images.pexels.com/photos/31551527/pexels-photo-31551527.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    contactName: 'Farhan A.',
    contactBranch: 'IT',
    contactRegNo: '22IT019',
    contactPhone: '+91 90000 00010',
  },
]

export default sampleItems
