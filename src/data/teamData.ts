export type Wing = 'Operations' | 'Content';

export interface DepartmentRoster {
  department: string;
  wing: Wing;
  leads: string[];
  core: string[];
}

export const CLUB_SOCIALS = {
  instagram: 'https://www.instagram.com/under25iiitkottayam/',
  handle: '@under25iiitkottayam',
};
export type MemberEntry =
  | string
  | {
      name: string;
      role?: string;
      photo?: string;
    };

export interface LeaderProfile {
  role: string;
  badge: string;
  name: string;
  photo: string;
}

export const LEADERSHIP: LeaderProfile[] = [
  {
    role: 'Faculty Advisor',
    badge: 'ADVISOR',
    name: '', // Leave empty for now — fill in name & Drive thumbnail link later
    photo: '',
  },
  {
    role: 'Campus Fellow',
    badge: 'FELLOW',
    name: 'Theertha S',
    photo: 'https://drive.google.com/thumbnail?id=1oSoDY9tF8LcXpmkjDj6UFlKyFjBVJOsE&sz=w1000',
  },
  {
    role: 'Head of Operations',
    badge: 'OPERATIONS',
    name: 'Krishnendu Rajesh',
    photo: 'https://drive.google.com/thumbnail?id=11hD7H-v9lnobeezbpuF3rNpFCYoVHKTl&sz=w1000',
  },
  {
    role: 'Head of Content',
    badge: 'CONTENT',
    name: 'Ann Mary George',
    photo: 'https://drive.google.com/thumbnail?id=1c1Gc0hylUG6Or3k73WzLt2NkxhMcVs07&sz=w1000',
  },
];
export const TEAM_ROSTER: DepartmentRoster[] = [
  // OPERATIONS WING
  {
    department: 'Events',
    wing: 'Operations',
    leads: ['Irfan', 'Lerissa'],
    core: ['Ankit', 'Pavan', 'VijayHarish', 'Navaneeth', 'Riya Singh', 'Robin Joe', 'Abin'],
  },
  {
    department: 'Culture',
    wing: 'Operations',
    leads: ['Azraa'],
    core: ['Jami Vamsi', 'Anmisha Ennapureddy', 'Moulish Varma', 'Sarathi',],
  },
  {
    department: 'Marketing',
    wing: 'Operations',
    leads: ['Shabareesh'],
    core: ['Nainika', 'Yatrasi Tatva', 'Sukruthi Greeshma', 'Kishlay Kunal'],
  },
  {
    department: 'Brands',
    wing: 'Operations',
    leads: ['Rhea Madhikar'],
    core: ['Balemarthy Kasyap', 'Nishanth', 'Devansh'],
  },
  {
    department: 'Finance',
    wing: 'Operations',
    leads: ['Sajish Sajan'],
    core: ['Sriram Chintapalli', 'Abhijit Ambadi'],
  },

  // CONTENT WING
  {
    department: 'Design',
    wing: 'Content',
    leads: ['Faiha PM'],
    core: ['R Devesh', 'Azraa','Sreyas Krishna', 'Niranjan Pradeep', 'Daksh Chandia'],
  },
  {
    department: 'Content',
    wing: 'Content',
    leads: ['Rayhaan Libish'],
    core: ['Armaan Choudhury', 'Nihal Reddy', 'Adarsh Raghuwanshi', 'Yatrasi Tatva','Aman Jaisal', 'Rishitha S'],
  },
  {
    department: 'Media',
    wing: 'Content',
    leads: ['Adith Mohan'],
    core: [
      'Deepak Rathore',
      'Siddharth Sharma',
      'Raviprakash Maurya',
      'Jayavardhan Kalagunta',
      'Balabhadrapatruni Ramakrishna','Chilukuri Ramcharan Reddy', 'Matthew'
    ],
  },
  {
    department: 'Technical',
    wing: 'Content',
    leads: ['Anita George'],
    core: ['Shyamsundar', 'Nitheen Kumar', 'Razin','Stephen Shanoj'],
  },
];