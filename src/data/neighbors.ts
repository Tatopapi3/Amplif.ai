export type Neighbor = {
  id: number;
  name: string;
  avatar: string;
  bio: string;
  borough: string; // display form, e.g. "Brooklyn"
  neighborhood: string;
  skillsHave: string[];
  skillsNeed: string[];
  hobbies: string[];
  music: string[];
};

// Sample neighbors. This is a front-end prototype: there is no backend, so the
// directory and the matches are computed over this fixed list.
export const neighbors: Neighbor[] = [
  {
    id: 1, name: "Maria Santos", avatar: "MS", borough: "Brooklyn", neighborhood: "Bed-Stuy",
    bio: "Retired teacher. Love gardening and baking sourdough. Bed-Stuy for 20 years.",
    skillsHave: ["Baking", "Tutoring", "Gardening"], skillsNeed: ["Plumbing", "PC Repair"],
    hobbies: ["Gardening", "Cooking", "Reading"], music: ["Salsa", "Jazz", "Gospel"],
  },
  {
    id: 2, name: "James Chen", avatar: "JC", borough: "Queens", neighborhood: "Astoria",
    bio: "Software engineer in Astoria. Happy to help with anything tech. Big basketball fan.",
    skillsHave: ["Coding", "Networking", "PC Repair"], skillsNeed: ["Carpentry", "Baking"],
    hobbies: ["Basketball", "Gaming", "Podcasts"], music: ["Hip Hop", "R&B", "House"],
  },
  {
    id: 3, name: "Aisha Johnson", avatar: "AJ", borough: "Manhattan", neighborhood: "Harlem",
    bio: "Licensed plumber and weekend DJ. Block party ready!",
    skillsHave: ["Plumbing", "DJ", "Event Planning"], skillsNeed: ["Gardening", "Graphic Design"],
    hobbies: ["Dancing", "Volunteering", "Movies"], music: ["Hip Hop", "Afrobeats", "House", "Dancehall"],
  },
  {
    id: 4, name: "Tom Kowalski", avatar: "TK", borough: "Brooklyn", neighborhood: "Bay Ridge",
    bio: "Carpenter in Bay Ridge. Building things is my therapy.",
    skillsHave: ["Carpentry", "Painting", "Furniture Repair"], skillsNeed: ["Coding", "Photography"],
    hobbies: ["Fishing", "Board Games", "Movies"], music: ["Rock", "Country"],
  },
  {
    id: 5, name: "Priya Patel", avatar: "PP", borough: "Brooklyn", neighborhood: "Park Slope",
    bio: "Photographer and yoga instructor. Just moved to Park Slope from the Bronx!",
    skillsHave: ["Photography", "Yoga", "Graphic Design"], skillsNeed: ["Carpentry", "Cooking"],
    hobbies: ["Yoga", "Photography", "Hiking"], music: ["Indie", "K-Pop", "R&B"],
  },
  {
    id: 6, name: "David Okafor", avatar: "DO", borough: "Brooklyn", neighborhood: "Crown Heights",
    bio: "Chef at a downtown restaurant. Will cook for favors! Crown Heights native.",
    skillsHave: ["Cooking", "Catering", "Meal Prep"], skillsNeed: ["Coding", "Gardening"],
    hobbies: ["Cooking", "Volunteering", "Travel"], music: ["Afrobeats", "R&B", "Dancehall", "Gospel"],
  },
];
