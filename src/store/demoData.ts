import type {
  WeddingWorkspace, WorkspaceMember, BudgetCategory, Payment, Vendor,
  Task, Guest, WeddingEvent, ShagunGift, TimelineEvent, Approval,
  Notification, MessageThread, Message, WorkspaceData,
} from './useWeddingStore'

// ============================================================
// WORKSPACE 1: Priya & Arjun — Mumbai, 70% planned
// ============================================================

const WS1_WORKSPACE: WeddingWorkspace = {
  id: 'ws-001',
  coupleName1: 'Priya',
  coupleName2: 'Arjun',
  weddingDate: '2026-11-15',
  location: 'Mumbai, India',
  venue: 'The Taj Mahal Palace',
  guestCount: 250,
  totalBudget: 5000000,
  currency: '₹',
  priorities: ['Photography', 'Venue', 'Catering'],
  weddingType: 'north_indian',
  createdAt: '2026-01-15T10:00:00Z',
}

const WS1_MEMBERS: WorkspaceMember[] = [
  { id: 'm-1', name: 'Priya Sharma', email: 'priya@example.com', role: 'couple', status: 'active' },
  { id: 'm-2', name: 'Arjun Mehta', email: 'arjun@example.com', role: 'couple', status: 'active' },
  { id: 'm-3', name: 'Sunita Agarwal', email: 'sunita.planner@example.com', role: 'planner', status: 'active' },
  { id: 'm-4', name: 'Rahul Sharma', email: 'rahul.family@example.com', role: 'family', status: 'active' },
]

const WS1_BUDGET: BudgetCategory[] = [
  { id: 'cat-1', name: 'Venue', icon: '🏛️', allocated: 1500000, spent: 1200000, color: '#C9956C' },
  { id: 'cat-2', name: 'Catering', icon: '🍽️', allocated: 1000000, spent: 650000, color: '#6B9E78' },
  { id: 'cat-3', name: 'Photography', icon: '📸', allocated: 400000, spent: 200000, color: '#8B7355' },
  { id: 'cat-4', name: 'Decoration', icon: '🌸', allocated: 500000, spent: 180000, color: '#E8D5C4' },
  { id: 'cat-5', name: 'Music & DJ', icon: '🎵', allocated: 200000, spent: 100000, color: '#d09468' },
  { id: 'cat-6', name: 'Attire', icon: '👗', allocated: 300000, spent: 220000, color: '#98c4a5' },
  { id: 'cat-7', name: 'Invitations', icon: '💌', allocated: 50000, spent: 35000, color: '#dfb797' },
  { id: 'cat-8', name: 'Honeymoon', icon: '✈️', allocated: 550000, spent: 0, color: '#79b289' },
]

const WS1_VENDORS: Vendor[] = [
  { id: 'v-1', name: 'Lens & Love Photography', category: 'Photography', description: 'Award-winning wedding photographers.', priceRange: '₹1.5L–₹3L', minPrice: 150000, maxPrice: 300000, rating: 4.9, reviewCount: 127, location: 'Mumbai', tags: ['Candid', 'Cinematic'], image: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=400&q=80', contact: '+91 98765 43210', isShortlisted: true, isOnboarded: true, status: 'booked' },
  { id: 'v-2', name: 'Bloom & Blossom Decor', category: 'Decoration', description: 'Luxury floral and decor specialists.', priceRange: '₹2L–₹8L', minPrice: 200000, maxPrice: 800000, rating: 4.8, reviewCount: 89, location: 'Mumbai', tags: ['Floral', 'Luxury'], image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&q=80', contact: '+91 98765 43211', isShortlisted: true, isOnboarded: false },
  { id: 'v-3', name: 'Spice Route Catering', category: 'Catering', description: 'Premium multi-cuisine catering.', priceRange: '₹800–₹2500/plate', minPrice: 800, maxPrice: 2500, rating: 4.7, reviewCount: 203, location: 'Mumbai', tags: ['Multi-cuisine', 'Live Counters'], image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=400&q=80', contact: '+91 98765 43212', isShortlisted: false, isOnboarded: false },
  { id: 'v-4', name: 'Rhythm & Beats DJ', category: 'Music & DJ', description: 'Professional DJ and live band.', priceRange: '₹80K–₹2L', minPrice: 80000, maxPrice: 200000, rating: 4.6, reviewCount: 156, location: 'Mumbai', tags: ['DJ', 'Bollywood'], image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80', contact: '+91 98765 43213', isShortlisted: true, isOnboarded: false },
  { id: 'v-5', name: 'Bridal Couture by Meera', category: 'Attire', description: 'Bespoke bridal wear.', priceRange: '₹1L–₹5L', minPrice: 100000, maxPrice: 500000, rating: 4.9, reviewCount: 74, location: 'Mumbai', tags: ['Bridal', 'Lehenga'], image: 'https://images.unsplash.com/photo-1594552072238-b8a33785b6cd?w=400&q=80', contact: '+91 98765 43214', isShortlisted: false, isOnboarded: false },
  { id: 'v-6', name: 'Golden Hour Films', category: 'Videography', description: 'Cinematic wedding films.', priceRange: '₹1.2L–₹2.5L', minPrice: 120000, maxPrice: 250000, rating: 4.8, reviewCount: 92, location: 'Mumbai', tags: ['Cinematic', 'Drone'], image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=400&q=80', contact: '+91 98765 43215', isShortlisted: false, isOnboarded: false },
]

const WS1_TASKS: Task[] = [
  { id: 't-1', title: 'Book wedding venue', description: 'Finalize contract with The Taj Mahal Palace', category: 'Venue', status: 'done', priority: 'high', dueDate: '2026-03-01', completedAt: '2026-02-28' },
  { id: 't-2', title: 'Send wedding invitations', description: 'Design, print and send invitations to all 250 guests', category: 'Invitations', status: 'in_progress', priority: 'high', dueDate: '2026-08-01', assignedTo: 'm-3' },
  { id: 't-3', title: 'Book photographer', description: 'Finalize photography package with Lens & Love', category: 'Photography', status: 'done', priority: 'high', dueDate: '2026-04-01', completedAt: '2026-03-15' },
  { id: 't-5', title: 'Book honeymoon flights', description: 'Book flights and hotel for Maldives honeymoon', category: 'Honeymoon', status: 'todo', priority: 'medium', dueDate: '2026-07-01' },
  { id: 't-8', title: 'Arrange guest accommodation', description: 'Block hotel rooms for outstation guests', category: 'Logistics', status: 'in_progress', priority: 'high', dueDate: '2026-08-15', assignedTo: 'm-3' },
  { id: 't-11', title: 'Book mehendi artist', description: 'Finalize mehendi artist for bridal and guest mehendi', category: 'Beauty', status: 'done', priority: 'high', dueDate: '2026-09-01', completedAt: '2026-08-20', eventId: 'evt-1' },
  { id: 't-12', title: 'Order mehendi decor', description: 'Green & yellow floral decor for mehendi area', category: 'Decoration', status: 'in_progress', priority: 'medium', dueDate: '2026-10-15', eventId: 'evt-1', assignedTo: 'm-3' },
  { id: 't-13', title: 'Plan mehendi playlist', description: 'Create Bollywood & folk music playlist', category: 'Music & DJ', status: 'todo', priority: 'low', dueDate: '2026-11-01', eventId: 'evt-1' },
  { id: 't-14', title: 'Arrange mehendi snacks', description: 'Order chaat, pani puri, and chai', category: 'Catering', status: 'todo', priority: 'medium', dueDate: '2026-11-05', eventId: 'evt-1' },
  { id: 't-15', title: 'Buy haldi ceremony supplies', description: 'Turmeric paste, flowers, banana leaves', category: 'Decoration', status: 'done', priority: 'high', dueDate: '2026-10-20', completedAt: '2026-10-18', eventId: 'evt-2' },
  { id: 't-16', title: 'Arrange haldi outfits', description: 'Yellow & white outfits for family', category: 'Attire', status: 'in_progress', priority: 'medium', dueDate: '2026-10-25', eventId: 'evt-2' },
  { id: 't-17', title: 'Haldi photography brief', description: 'Share shot list with photographer', category: 'Photography', status: 'todo', priority: 'medium', dueDate: '2026-11-05', eventId: 'evt-2' },
  { id: 't-18', title: 'Choreograph sangeet performances', description: 'Hire choreographer for 5 family dances', category: 'Events', status: 'in_progress', priority: 'high', dueDate: '2026-09-15', eventId: 'evt-3' },
  { id: 't-19', title: 'Book DJ for sangeet', description: 'Confirm Rhythm & Beats DJ', category: 'Music & DJ', status: 'done', priority: 'high', dueDate: '2026-08-01', completedAt: '2026-07-28', eventId: 'evt-3' },
  { id: 't-20', title: 'Sangeet stage & lighting', description: 'Set up dance floor, stage, LED lighting', category: 'Decoration', status: 'todo', priority: 'high', dueDate: '2026-11-10', eventId: 'evt-3' },
  { id: 't-21', title: 'Order sangeet dinner menu', description: 'Cocktail-style dinner with live counters', category: 'Catering', status: 'todo', priority: 'medium', dueDate: '2026-10-30', eventId: 'evt-3' },
  { id: 't-4', title: 'Finalize catering menu', description: 'Taste test and confirm menu for wedding lunch', category: 'Catering', status: 'in_progress', priority: 'high', dueDate: '2026-09-01', eventId: 'evt-4', assignedTo: 'm-3' },
  { id: 't-9', title: 'Finalize mandap decoration', description: 'Confirm floral mandap and aisle decor', category: 'Decoration', status: 'todo', priority: 'high', dueDate: '2026-07-15', eventId: 'evt-4' },
  { id: 't-22', title: 'Book pandit for ceremony', description: 'Confirm pandit ji and discuss rituals', category: 'Events', status: 'done', priority: 'high', dueDate: '2026-06-01', completedAt: '2026-05-20', eventId: 'evt-4' },
  { id: 't-23', title: 'Bridal entry planning', description: 'Plan bridal entry with phoolon ki chadar', category: 'Events', status: 'todo', priority: 'medium', dueDate: '2026-11-01', eventId: 'evt-4' },
  { id: 't-24', title: 'Groom baraat arrangements', description: 'Book ghodi, band baaja, plan baraat route', category: 'Logistics', status: 'in_progress', priority: 'high', dueDate: '2026-10-15', eventId: 'evt-4', assignedTo: 'm-3' },
  { id: 't-25', title: 'Plan reception seating', description: 'Create table assignments for 250 guests', category: 'Logistics', status: 'todo', priority: 'high', dueDate: '2026-11-01', eventId: 'evt-5' },
  { id: 't-26', title: 'Order reception cake', description: '5-tier wedding cake', category: 'Catering', status: 'todo', priority: 'medium', dueDate: '2026-10-20', eventId: 'evt-5' },
  { id: 't-27', title: 'Reception stage backdrop', description: 'Design couple stage backdrop with LED', category: 'Decoration', status: 'todo', priority: 'high', dueDate: '2026-10-25', eventId: 'evt-5' },
  { id: 't-28', title: 'First dance song selection', description: 'Choose and practice first dance song', category: 'Music & DJ', status: 'todo', priority: 'low', dueDate: '2026-11-05', eventId: 'evt-5' },
  { id: 't-29', title: 'Prepare vidaai items', description: 'Rice, flowers, coconut, kalire', category: 'Events', status: 'todo', priority: 'medium', dueDate: '2026-11-10', eventId: 'evt-6' },
  { id: 't-30', title: 'Decorate getaway car', description: 'Flower decoration and "Just Married" sign', category: 'Decoration', status: 'todo', priority: 'low', dueDate: '2026-11-12', eventId: 'evt-6' },
]

const WS1_GUESTS: Guest[] = [
  { id: 'g-1', firstName: 'Rahul', lastName: 'Sharma', email: 'rahul@example.com', phone: '+91 98765 11111', rsvpStatus: 'confirmed', side: 'groom', mealPreference: 'Veg', plusOne: false },
  { id: 'g-2', firstName: 'Sunita', lastName: 'Patel', email: 'sunita@example.com', phone: '+91 98765 22222', rsvpStatus: 'confirmed', side: 'bride', mealPreference: 'Veg', plusOne: true, plusOneName: 'Vikram Patel' },
  { id: 'g-3', firstName: 'Amit', lastName: 'Kumar', email: 'amit@example.com', rsvpStatus: 'invited', side: 'groom', plusOne: false },
  { id: 'g-4', firstName: 'Deepa', lastName: 'Nair', email: 'deepa@example.com', rsvpStatus: 'declined', side: 'bride', plusOne: false },
  { id: 'g-5', firstName: 'Rohan', lastName: 'Mehta', email: 'rohan@example.com', rsvpStatus: 'maybe', side: 'both', mealPreference: 'Non-veg', plusOne: true },
  { id: 'g-6', firstName: 'Kavya', lastName: 'Reddy', email: 'kavya@example.com', rsvpStatus: 'confirmed', side: 'bride', mealPreference: 'Vegan', dietaryRestrictions: 'Gluten-free', plusOne: false },
  { id: 'g-7', firstName: 'Vikram', lastName: 'Singh', email: 'vikram@example.com', phone: '+91 98765 33333', rsvpStatus: 'confirmed', side: 'groom', mealPreference: 'Non-veg', plusOne: true, plusOneName: 'Neha Singh' },
  { id: 'g-8', firstName: 'Ananya', lastName: 'Gupta', email: 'ananya@example.com', rsvpStatus: 'confirmed', side: 'bride', mealPreference: 'Veg', plusOne: false },
  { id: 'g-9', firstName: 'Karan', lastName: 'Malhotra', email: 'karan@example.com', rsvpStatus: 'confirmed', side: 'groom', mealPreference: 'Non-veg', plusOne: false },
  { id: 'g-10', firstName: 'Meera', lastName: 'Iyer', email: 'meera@example.com', rsvpStatus: 'invited', side: 'bride', plusOne: true },
  { id: 'g-11', firstName: 'Sanjay', lastName: 'Verma', email: 'sanjay@example.com', rsvpStatus: 'confirmed', side: 'groom', mealPreference: 'Veg', plusOne: false },
  { id: 'g-12', firstName: 'Pooja', lastName: 'Deshmukh', email: 'pooja@example.com', rsvpStatus: 'maybe', side: 'bride', plusOne: false },
  { id: 'g-13', firstName: 'Nikhil', lastName: 'Joshi', email: 'nikhil@example.com', rsvpStatus: 'confirmed', side: 'both', mealPreference: 'Veg', plusOne: true, plusOneName: 'Ritu Joshi' },
  { id: 'g-14', firstName: 'Shreya', lastName: 'Kapoor', email: 'shreya@example.com', rsvpStatus: 'invited', side: 'bride', plusOne: false },
  { id: 'g-15', firstName: 'Aditya', lastName: 'Rao', email: 'aditya@example.com', rsvpStatus: 'confirmed', side: 'groom', mealPreference: 'Non-veg', plusOne: false },
]

const WS1_EVENTS: WeddingEvent[] = [
  { id: 'evt-1', name: 'Mehendi', icon: '🌿', date: '2026-11-12', time: '04:00 PM', endTime: '09:00 PM', venue: 'Sharma Residence, Juhu', description: 'Traditional mehendi ceremony with music and dance', guestIds: ['g-1', 'g-2', 'g-6', 'g-7', 'g-8', 'g-10', 'g-12', 'g-13', 'g-14'], vendorIds: [], dressCode: 'Green & Yellow Traditional', budget: 200000, spent: 80000, status: 'confirmed', order: 1 },
  { id: 'evt-2', name: 'Haldi', icon: '💛', date: '2026-11-13', time: '10:00 AM', endTime: '01:00 PM', venue: 'Sharma Residence, Juhu', description: 'Haldi ceremony for bride and groom', guestIds: ['g-1', 'g-2', 'g-7', 'g-8', 'g-11', 'g-13'], vendorIds: [], dressCode: 'Yellow & White', budget: 100000, spent: 40000, status: 'confirmed', order: 2 },
  { id: 'evt-3', name: 'Sangeet', icon: '💃', date: '2026-11-13', time: '07:00 PM', endTime: '12:00 AM', venue: 'Grand Ballroom, Taj Lands End', description: 'Grand sangeet night with performances, DJ, and dinner', guestIds: [], vendorIds: ['v-4'], dressCode: 'Cocktail / Indo-Western', budget: 500000, spent: 250000, status: 'confirmed', order: 3 },
  { id: 'evt-4', name: 'Wedding Ceremony', icon: '💍', date: '2026-11-14', time: '10:00 AM', endTime: '02:00 PM', venue: 'The Taj Mahal Palace, Mumbai', description: 'Main wedding ceremony with traditional rituals', guestIds: [], vendorIds: ['v-1', 'v-2'], dressCode: 'Traditional Indian', budget: 800000, spent: 400000, status: 'planning', order: 4 },
  { id: 'evt-5', name: 'Reception', icon: '🥂', date: '2026-11-15', time: '07:00 PM', endTime: '11:30 PM', venue: 'The Taj Mahal Palace, Mumbai', description: 'Grand reception dinner and celebration', guestIds: [], vendorIds: ['v-1', 'v-3', 'v-4'], dressCode: 'Formal / Evening Wear', budget: 700000, spent: 300000, status: 'planning', order: 5 },
  { id: 'evt-6', name: 'Vidaai', icon: '🙏', date: '2026-11-15', time: '12:00 AM', endTime: '01:00 AM', venue: 'The Taj Mahal Palace, Mumbai', description: 'Emotional farewell ceremony', guestIds: ['g-1', 'g-2', 'g-7', 'g-8', 'g-11', 'g-13'], vendorIds: ['v-1'], budget: 50000, spent: 0, status: 'planning', order: 6 },
]

const WS1_PAYMENTS: Payment[] = [
  { id: 'pay-1', vendorName: 'The Taj Mahal Palace', categoryId: 'cat-1', amount: 800000, dueDate: '2026-03-01', paidDate: '2026-02-28', status: 'paid', notes: 'Venue booking advance (50%)' },
  { id: 'pay-2', vendorName: 'The Taj Mahal Palace', categoryId: 'cat-1', amount: 400000, dueDate: '2026-09-01', status: 'pending', notes: 'Venue second installment' },
  { id: 'pay-3', vendorName: 'Lens & Love Photography', categoryId: 'cat-3', amount: 200000, dueDate: '2026-04-01', paidDate: '2026-03-15', status: 'paid', notes: 'Photography package advance' },
  { id: 'pay-4', vendorName: 'Spice Route Catering', categoryId: 'cat-2', amount: 350000, dueDate: '2026-08-01', paidDate: '2026-07-28', status: 'paid', notes: 'Catering advance (35%)' },
  { id: 'pay-5', vendorName: 'Spice Route Catering', categoryId: 'cat-2', amount: 300000, dueDate: '2026-10-15', status: 'pending', notes: 'Catering second installment' },
  { id: 'pay-6', vendorName: 'Bloom & Blossom Decor', categoryId: 'cat-4', amount: 180000, dueDate: '2026-09-15', paidDate: '2026-09-10', status: 'paid', notes: 'Decoration advance' },
  { id: 'pay-7', vendorName: 'Rhythm & Beats DJ', categoryId: 'cat-5', amount: 100000, dueDate: '2026-10-01', paidDate: '2026-09-28', status: 'paid', notes: 'DJ booking full payment' },
  { id: 'pay-8', vendorName: 'Bridal Couture by Meera', categoryId: 'cat-6', amount: 220000, dueDate: '2026-08-15', paidDate: '2026-08-10', status: 'paid', notes: 'Bridal lehenga + groom sherwani' },
  { id: 'pay-9', vendorName: 'Royal Prints', categoryId: 'cat-7', amount: 35000, dueDate: '2026-07-01', paidDate: '2026-06-28', status: 'paid', notes: 'Wedding invitation cards' },
  { id: 'pay-10', vendorName: 'The Taj Mahal Palace', categoryId: 'cat-1', amount: 300000, dueDate: '2026-11-01', status: 'pending', notes: 'Venue final payment' },
]

const WS1_SHAGUN: ShagunGift[] = [
  { id: 'sg-1', guestName: 'Sharma Parivar (Dada-Dadi)', type: 'cash', amount: 51000, description: 'Shagun envelope', side: 'groom', direction: 'received', date: '2026-11-14', eventId: 'evt-4', notes: 'Blessed the couple' },
  { id: 'sg-2', guestName: 'Patel Family', type: 'gold', amount: 150000, description: 'Gold necklace set', side: 'bride', direction: 'received', date: '2026-11-14', eventId: 'evt-4' },
  { id: 'sg-3', guestName: 'Amit Kumar', type: 'cash', amount: 11000, description: 'Cash envelope', side: 'groom', direction: 'received', date: '2026-11-14', eventId: 'evt-4' },
  { id: 'sg-4', guestName: 'Rohan & Priya Mehta', type: 'gift', amount: 25000, description: 'Dyson Air Purifier', side: 'both', direction: 'received', date: '2026-11-15', eventId: 'evt-5' },
  { id: 'sg-5', guestName: 'Kavya Reddy', type: 'cash', amount: 21000, description: 'Shagun envelope', side: 'bride', direction: 'received', date: '2026-11-14', eventId: 'evt-4' },
  { id: 'sg-6', guestName: 'Vikram & Neha Singh', type: 'gold', amount: 80000, description: 'Gold bangles pair', side: 'groom', direction: 'received', date: '2026-11-14', eventId: 'evt-4' },
  { id: 'sg-7', guestName: 'Ananya Gupta', type: 'gift', description: 'Handmade photo album', side: 'bride', direction: 'received', date: '2026-11-15', eventId: 'evt-5' },
  { id: 'sg-8', guestName: 'Karan Malhotra', type: 'cash', amount: 31000, description: 'Cash envelope', side: 'groom', direction: 'received', date: '2026-11-14', eventId: 'evt-4' },
  { id: 'sg-9', guestName: 'To Groom\'s Nani', type: 'cash', amount: 11000, description: 'Shagun to elders', side: 'groom', direction: 'given', date: '2026-11-14', eventId: 'evt-4' },
]

const WS1_TIMELINE: TimelineEvent[] = [
  { id: 'te-1', title: 'Engagement Ceremony', description: 'Ring exchange at family home', date: '2025-12-20', time: '11:00 AM', category: 'milestone', status: 'completed' },
  { id: 'te-2', title: 'Venue Booking Confirmed', description: 'Taj Mahal Palace contract signed', date: '2026-02-28', category: 'milestone', status: 'completed' },
  { id: 'te-3', title: 'Send Invitations', description: 'Mail invitations to all guests', date: '2026-08-01', category: 'task', status: 'upcoming' },
  { id: 'te-6', title: 'Wedding Ceremony', description: 'Main wedding ceremony at The Taj', date: '2026-11-15', time: '10:00 AM', category: 'ceremony', status: 'upcoming' },
  { id: 'te-7', title: 'Wedding Reception', description: 'Grand reception dinner', date: '2026-11-15', time: '7:00 PM', category: 'reception', status: 'upcoming' },
]

const WS1_APPROVALS: Approval[] = [
  { id: 'a-1', title: 'Catering Menu Approval', description: 'Please review the final catering menu for 250 guests including 3 live counters.', requestedBy: 'Sunita Agarwal', requestedAt: '2026-03-18T10:00:00Z', category: 'Catering', status: 'pending' },
  { id: 'a-2', title: 'Decoration Theme Proposal', description: 'Bloom & Blossom has submitted their decoration theme proposal.', requestedBy: 'Sunita Agarwal', requestedAt: '2026-03-17T14:00:00Z', category: 'Decoration', status: 'pending' },
  { id: 'a-3', title: 'Photography Package Upgrade', description: 'Recommending premium package for drone coverage.', requestedBy: 'Sunita Agarwal', requestedAt: '2026-03-15T09:00:00Z', category: 'Photography', status: 'approved', decidedAt: '2026-03-16T11:00:00Z', comments: 'Approved! Proceed with drone coverage.' },
]

const WS1_NOTIFICATIONS: Notification[] = [
  { id: 'n-1', title: 'Payment Due Soon', message: 'Venue deposit of ₹3,00,000 is due in 7 days', type: 'warning', timestamp: new Date(Date.now() - 3600000).toISOString(), isRead: false, link: '/budget' },
  { id: 'n-2', title: 'New Approval Request', message: 'Catering menu submitted for approval', type: 'info', timestamp: new Date(Date.now() - 7200000).toISOString(), isRead: false, link: '/approvals' },
  { id: 'n-3', title: 'Task Completed', message: 'Photographer booking confirmed', type: 'success', timestamp: new Date(Date.now() - 86400000).toISOString(), isRead: true },
  { id: 'n-4', title: 'Guest RSVP Update', message: '12 new guests have confirmed attendance', type: 'info', timestamp: new Date(Date.now() - 172800000).toISOString(), isRead: true },
]

const WS1_THREADS: MessageThread[] = [
  { id: 'th-1', title: 'Wedding Planner Chat', participants: ['m-1', 'm-2', 'm-3'], lastMessage: 'I\'ve updated the timeline for the mehendi ceremony', lastMessageTime: new Date(Date.now() - 1800000).toISOString(), unreadCount: 2 },
  { id: 'th-2', title: 'Photography Team', participants: ['m-1', 'm-2'], lastMessage: 'Pre-wedding shoot confirmed for October 5th', lastMessageTime: new Date(Date.now() - 3600000).toISOString(), unreadCount: 0 },
  { id: 'th-3', title: 'Family Group', participants: ['m-1', 'm-2', 'm-4'], lastMessage: 'Guest list from dad\'s side is ready', lastMessageTime: new Date(Date.now() - 86400000).toISOString(), unreadCount: 1 },
]

const WS1_MESSAGES: Message[] = [
  { id: 'msg-1', threadId: 'th-1', senderId: 'm-3', senderName: 'Sunita Agarwal', senderRole: 'planner', content: 'Good morning! I\'ve updated the timeline for the mehendi ceremony.', timestamp: new Date(Date.now() - 1800000).toISOString(), isRead: false },
  { id: 'msg-2', threadId: 'th-1', senderId: 'm-1', senderName: 'Priya Sharma', senderRole: 'couple', content: 'Thank you Sunita! We\'ll review it today.', timestamp: new Date(Date.now() - 1700000).toISOString(), isRead: true },
  { id: 'msg-3', threadId: 'th-2', senderId: 'm-1', senderName: 'Priya Sharma', senderRole: 'couple', content: 'Pre-wedding shoot confirmed for October 5th at Bandra Fort.', timestamp: new Date(Date.now() - 3600000).toISOString(), isRead: true },
]

// ============================================================
// WORKSPACE 2: Neha & Raj — Delhi, 30% planned (early stage)
// ============================================================

const WS2_WORKSPACE: WeddingWorkspace = {
  id: 'ws-002',
  coupleName1: 'Neha',
  coupleName2: 'Raj',
  weddingDate: '2027-02-20',
  location: 'New Delhi, India',
  venue: 'ITC Maurya',
  guestCount: 400,
  totalBudget: 3000000,
  currency: '₹',
  priorities: ['Catering', 'Decoration', 'Music & DJ'],
  weddingType: 'punjabi',
  createdAt: '2026-02-01T10:00:00Z',
}

const WS2_MEMBERS: WorkspaceMember[] = [
  { id: 'ws2-m1', name: 'Neha Kapoor', email: 'neha@example.com', role: 'couple', status: 'active' },
  { id: 'ws2-m2', name: 'Raj Malhotra', email: 'raj@example.com', role: 'couple', status: 'active' },
  { id: 'm-3', name: 'Sunita Agarwal', email: 'sunita.planner@example.com', role: 'planner', status: 'active' },
]

const WS2_BUDGET: BudgetCategory[] = [
  { id: 'ws2-cat-1', name: 'Venue', icon: '🏛️', allocated: 800000, spent: 400000, color: '#C9956C' },
  { id: 'ws2-cat-2', name: 'Catering', icon: '🍽️', allocated: 800000, spent: 0, color: '#6B9E78' },
  { id: 'ws2-cat-3', name: 'Photography', icon: '📸', allocated: 300000, spent: 0, color: '#8B7355' },
  { id: 'ws2-cat-4', name: 'Decoration', icon: '🌸', allocated: 400000, spent: 0, color: '#E8D5C4' },
  { id: 'ws2-cat-5', name: 'Music & DJ', icon: '🎵', allocated: 200000, spent: 0, color: '#d09468' },
  { id: 'ws2-cat-6', name: 'Attire', icon: '👗', allocated: 250000, spent: 0, color: '#98c4a5' },
  { id: 'ws2-cat-7', name: 'Invitations', icon: '💌', allocated: 50000, spent: 0, color: '#dfb797' },
]

const WS2_TASKS: Task[] = [
  { id: 'ws2-t1', title: 'Book venue', description: 'Finalize ITC Maurya for wedding', category: 'Venue', status: 'done', priority: 'high', dueDate: '2026-06-01', completedAt: '2026-05-28' },
  { id: 'ws2-t2', title: 'Shortlist photographers', description: 'Research and shortlist 5 photographers in Delhi', category: 'Photography', status: 'in_progress', priority: 'high', dueDate: '2026-08-01', assignedTo: 'm-3' },
  { id: 'ws2-t3', title: 'Finalize guest list', description: 'Compile guest list from both families', category: 'Logistics', status: 'in_progress', priority: 'high', dueDate: '2026-09-01' },
  { id: 'ws2-t4', title: 'Book caterer', description: 'Taste test and book caterer for 400 guests', category: 'Catering', status: 'todo', priority: 'high', dueDate: '2026-10-01', assignedTo: 'm-3' },
  { id: 'ws2-t5', title: 'Design invitations', description: 'Work with designer on wedding card design', category: 'Invitations', status: 'todo', priority: 'medium', dueDate: '2026-10-15' },
  { id: 'ws2-t6', title: 'Book mehendi artist', description: 'Find and book mehendi artist for Delhi', category: 'Beauty', status: 'todo', priority: 'medium', dueDate: '2026-11-01', eventId: 'ws2-evt-1' },
]

const WS2_GUESTS: Guest[] = [
  { id: 'ws2-g1', firstName: 'Ravi', lastName: 'Kapoor', rsvpStatus: 'confirmed', side: 'bride', plusOne: false },
  { id: 'ws2-g2', firstName: 'Simran', lastName: 'Malhotra', rsvpStatus: 'confirmed', side: 'groom', plusOne: true, plusOneName: 'Harpreet Malhotra' },
  { id: 'ws2-g3', firstName: 'Deepak', lastName: 'Khanna', rsvpStatus: 'invited', side: 'groom', plusOne: false },
  { id: 'ws2-g4', firstName: 'Priti', lastName: 'Bhatia', rsvpStatus: 'invited', side: 'bride', plusOne: false },
]

const WS2_EVENTS: WeddingEvent[] = [
  { id: 'ws2-evt-1', name: 'Mehendi', icon: '🌿', date: '2027-02-18', time: '04:00 PM', venue: 'Kapoor Residence', description: 'Mehendi ceremony', guestIds: [], vendorIds: [], budget: 150000, spent: 0, status: 'planning', order: 1 },
  { id: 'ws2-evt-2', name: 'Sangeet', icon: '💃', date: '2027-02-19', time: '07:00 PM', venue: 'ITC Maurya Ballroom', description: 'Sangeet night', guestIds: [], vendorIds: [], budget: 300000, spent: 0, status: 'planning', order: 2 },
  { id: 'ws2-evt-3', name: 'Wedding', icon: '💍', date: '2027-02-20', time: '11:00 AM', venue: 'ITC Maurya', description: 'Wedding ceremony', guestIds: [], vendorIds: [], budget: 500000, spent: 0, status: 'planning', order: 3 },
  { id: 'ws2-evt-4', name: 'Reception', icon: '🥂', date: '2027-02-20', time: '07:00 PM', venue: 'ITC Maurya', description: 'Reception dinner', guestIds: [], vendorIds: [], budget: 400000, spent: 0, status: 'planning', order: 4 },
]

const WS2_THREADS: MessageThread[] = [
  { id: 'ws2-th1', title: 'Planner Chat', participants: ['ws2-m1', 'ws2-m2', 'm-3'], lastMessage: 'Let\'s start shortlisting photographers this week', lastMessageTime: new Date(Date.now() - 86400000).toISOString(), unreadCount: 1 },
]

const WS2_MESSAGES: Message[] = [
  { id: 'ws2-msg1', threadId: 'ws2-th1', senderId: 'm-3', senderName: 'Sunita Agarwal', senderRole: 'planner', content: 'Let\'s start shortlisting photographers this week. I have 5 great options in Delhi.', timestamp: new Date(Date.now() - 86400000).toISOString(), isRead: false },
]

// ============================================================
// WORKSPACE 3: Aisha & Kabir — Goa, 95% planned (almost done)
// ============================================================

const WS3_WORKSPACE: WeddingWorkspace = {
  id: 'ws-003',
  coupleName1: 'Aisha',
  coupleName2: 'Kabir',
  weddingDate: '2026-04-10',
  location: 'Goa, India',
  venue: 'W Goa',
  guestCount: 120,
  totalBudget: 8000000,
  currency: '₹',
  priorities: ['Venue', 'Photography', 'Decoration'],
  weddingType: 'muslim',
  createdAt: '2025-06-01T10:00:00Z',
}

const WS3_MEMBERS: WorkspaceMember[] = [
  { id: 'ws3-m1', name: 'Aisha Khan', email: 'aisha@example.com', role: 'couple', status: 'active' },
  { id: 'ws3-m2', name: 'Kabir Ahmed', email: 'kabir@example.com', role: 'couple', status: 'active' },
  { id: 'm-3', name: 'Sunita Agarwal', email: 'sunita.planner@example.com', role: 'planner', status: 'active' },
  { id: 'ws3-m4', name: 'Fatima Khan', email: 'fatima@example.com', role: 'family', status: 'active' },
]

const WS3_BUDGET: BudgetCategory[] = [
  { id: 'ws3-cat-1', name: 'Venue', icon: '🏛️', allocated: 2500000, spent: 2500000, color: '#C9956C' },
  { id: 'ws3-cat-2', name: 'Catering', icon: '🍽️', allocated: 1500000, spent: 1400000, color: '#6B9E78' },
  { id: 'ws3-cat-3', name: 'Photography', icon: '📸', allocated: 800000, spent: 800000, color: '#8B7355' },
  { id: 'ws3-cat-4', name: 'Decoration', icon: '🌸', allocated: 1200000, spent: 1100000, color: '#E8D5C4' },
  { id: 'ws3-cat-5', name: 'Music', icon: '🎵', allocated: 500000, spent: 500000, color: '#d09468' },
  { id: 'ws3-cat-6', name: 'Attire', icon: '👗', allocated: 600000, spent: 580000, color: '#98c4a5' },
  { id: 'ws3-cat-7', name: 'Invitations', icon: '💌', allocated: 100000, spent: 95000, color: '#dfb797' },
  { id: 'ws3-cat-8', name: 'Honeymoon', icon: '✈️', allocated: 800000, spent: 750000, color: '#79b289' },
]

const WS3_TASKS: Task[] = [
  { id: 'ws3-t1', title: 'Book W Goa', description: 'Venue confirmed', category: 'Venue', status: 'done', priority: 'high', dueDate: '2025-09-01', completedAt: '2025-08-15' },
  { id: 'ws3-t2', title: 'Book photographer', description: 'Dabboo Ratnani Studios confirmed', category: 'Photography', status: 'done', priority: 'high', dueDate: '2025-10-01', completedAt: '2025-09-20' },
  { id: 'ws3-t3', title: 'Finalize catering', description: 'Halal multi-cuisine menu finalized', category: 'Catering', status: 'done', priority: 'high', dueDate: '2025-12-01', completedAt: '2025-11-25' },
  { id: 'ws3-t4', title: 'Send invitations', description: 'All 120 invitations sent', category: 'Invitations', status: 'done', priority: 'high', dueDate: '2026-01-15', completedAt: '2026-01-10' },
  { id: 'ws3-t5', title: 'Final venue walkthrough', description: 'Last walkthrough with decorator', category: 'Venue', status: 'done', priority: 'high', dueDate: '2026-03-20', completedAt: '2026-03-18', assignedTo: 'm-3' },
  { id: 'ws3-t6', title: 'Confirm all vendor arrivals', description: 'Verify all vendors confirmed for Goa travel', category: 'Logistics', status: 'in_progress', priority: 'high', dueDate: '2026-04-05', assignedTo: 'm-3' },
  { id: 'ws3-t7', title: 'Final guest RSVP follow-up', description: 'Call remaining 5 guests for confirmation', category: 'Logistics', status: 'todo', priority: 'medium', dueDate: '2026-04-01' },
]

const WS3_GUESTS: Guest[] = [
  { id: 'ws3-g1', firstName: 'Zara', lastName: 'Khan', rsvpStatus: 'confirmed', side: 'bride', mealPreference: 'Non-veg', plusOne: false },
  { id: 'ws3-g2', firstName: 'Omar', lastName: 'Ahmed', rsvpStatus: 'confirmed', side: 'groom', mealPreference: 'Non-veg', plusOne: true, plusOneName: 'Sara Ahmed' },
  { id: 'ws3-g3', firstName: 'Farah', lastName: 'Siddiqui', rsvpStatus: 'confirmed', side: 'bride', plusOne: false },
  { id: 'ws3-g4', firstName: 'Imran', lastName: 'Patel', rsvpStatus: 'confirmed', side: 'groom', plusOne: false },
  { id: 'ws3-g5', firstName: 'Nadia', lastName: 'Sheikh', rsvpStatus: 'maybe', side: 'bride', plusOne: true },
]

const WS3_EVENTS: WeddingEvent[] = [
  { id: 'ws3-evt-1', name: 'Mehndi', icon: '🌿', date: '2026-04-08', time: '04:00 PM', venue: 'W Goa Poolside', description: 'Mehndi ceremony by the pool', guestIds: ['ws3-g1', 'ws3-g3'], vendorIds: [], budget: 300000, spent: 280000, status: 'confirmed', order: 1 },
  { id: 'ws3-evt-2', name: 'Nikah', icon: '🕌', date: '2026-04-10', time: '11:00 AM', venue: 'W Goa Lawn', description: 'Nikah ceremony', guestIds: [], vendorIds: [], budget: 500000, spent: 480000, status: 'confirmed', order: 2 },
  { id: 'ws3-evt-3', name: 'Walima', icon: '🥂', date: '2026-04-10', time: '07:00 PM', venue: 'W Goa Ballroom', description: 'Grand walima reception', guestIds: [], vendorIds: [], budget: 800000, spent: 750000, status: 'confirmed', order: 3 },
]

const WS3_THREADS: MessageThread[] = [
  { id: 'ws3-th1', title: 'Final Preparations', participants: ['ws3-m1', 'ws3-m2', 'm-3'], lastMessage: 'All vendors confirmed for April 8-10!', lastMessageTime: new Date(Date.now() - 43200000).toISOString(), unreadCount: 0 },
]

const WS3_MESSAGES: Message[] = [
  { id: 'ws3-msg1', threadId: 'ws3-th1', senderId: 'm-3', senderName: 'Sunita Agarwal', senderRole: 'planner', content: 'All vendors confirmed for April 8-10! Everything is on track. 🎉', timestamp: new Date(Date.now() - 43200000).toISOString(), isRead: true },
]

// ============================================================
// EXPORT ALL DEMO WORKSPACES
// ============================================================

export function buildDemoWorkspace1(): WorkspaceData {
  return {
    workspace: WS1_WORKSPACE,
    members: WS1_MEMBERS,
    budgetCategories: WS1_BUDGET,
    payments: WS1_PAYMENTS,
    vendors: WS1_VENDORS,
    tasks: WS1_TASKS,
    guests: WS1_GUESTS,
    messageThreads: WS1_THREADS,
    messages: WS1_MESSAGES,
    timelineEvents: WS1_TIMELINE,
    approvals: WS1_APPROVALS,
    notifications: WS1_NOTIFICATIONS,
    weddingEvents: WS1_EVENTS,
    shagunGifts: WS1_SHAGUN,
  }
}

export function buildDemoWorkspace2(): WorkspaceData {
  return {
    workspace: WS2_WORKSPACE,
    members: WS2_MEMBERS,
    budgetCategories: WS2_BUDGET,
    payments: [{ id: 'ws2-pay1', vendorName: 'ITC Maurya', categoryId: 'ws2-cat-1', amount: 400000, dueDate: '2026-06-01', paidDate: '2026-05-28', status: 'paid', notes: 'Venue advance' }],
    vendors: [],
    tasks: WS2_TASKS,
    guests: WS2_GUESTS,
    messageThreads: WS2_THREADS,
    messages: WS2_MESSAGES,
    timelineEvents: [],
    approvals: [],
    notifications: [{ id: 'ws2-n1', title: 'Welcome!', message: 'Your wedding workspace is set up. Start by shortlisting vendors.', type: 'info', timestamp: new Date(Date.now() - 86400000).toISOString(), isRead: false }],
    weddingEvents: WS2_EVENTS,
    shagunGifts: [],
  }
}

export function buildDemoWorkspace3(): WorkspaceData {
  return {
    workspace: WS3_WORKSPACE,
    members: WS3_MEMBERS,
    budgetCategories: WS3_BUDGET,
    payments: [
      { id: 'ws3-pay1', vendorName: 'W Goa', categoryId: 'ws3-cat-1', amount: 2500000, dueDate: '2025-09-01', paidDate: '2025-08-15', status: 'paid', notes: 'Venue full payment' },
      { id: 'ws3-pay2', vendorName: 'Dabboo Ratnani Studios', categoryId: 'ws3-cat-3', amount: 800000, dueDate: '2025-10-01', paidDate: '2025-09-20', status: 'paid', notes: 'Photography full payment' },
      { id: 'ws3-pay3', vendorName: 'Royal Caterers', categoryId: 'ws3-cat-2', amount: 1400000, dueDate: '2026-03-01', paidDate: '2026-02-28', status: 'paid', notes: 'Catering full payment' },
    ],
    vendors: [],
    tasks: WS3_TASKS,
    guests: WS3_GUESTS,
    messageThreads: WS3_THREADS,
    messages: WS3_MESSAGES,
    timelineEvents: [],
    approvals: [{ id: 'ws3-a1', title: 'Final Menu Approval', description: 'Halal menu finalized with 8 courses.', requestedBy: 'Sunita Agarwal', requestedAt: '2026-03-01T10:00:00Z', category: 'Catering', status: 'approved', decidedAt: '2026-03-02T10:00:00Z', comments: 'Looks perfect!' }],
    notifications: [{ id: 'ws3-n1', title: '🎉 Almost There!', message: 'Only 20 days until the wedding!', type: 'success', timestamp: new Date(Date.now() - 3600000).toISOString(), isRead: false }],
    weddingEvents: WS3_EVENTS,
    shagunGifts: [],
  }
}
