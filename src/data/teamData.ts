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
    core: ['Jami Vamsi', 'Anmisha Ennapureddy', 'Moulish Varma', 'Sarathi'],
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
    core: ['R Devesh', 'Azraa'],
  },
  {
    department: 'Content',
    wing: 'Content',
    leads: ['Rayhaan Libish'],
    core: ['Armaan Choudhury', 'Nihal Reddy', 'Adarsh Raghuwanshi', 'Yatrasi Tatva'],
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
      'Balabhadrapatruni Ramakrishna',
    ],
  },
  {
    department: 'Technical',
    wing: 'Content',
    leads: ['Anita George'],
    core: ['Shyamsundar', 'Nitheen Kumar', 'Razin'],
  },
];