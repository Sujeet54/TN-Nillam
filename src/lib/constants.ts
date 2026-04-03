export const TN_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore',
  'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram',
  'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai',
  'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
  'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi',
  'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur',
  'Vellore', 'Villupuram', 'Virudhunagar',
]

export const PROPERTY_TYPES = [
  { value: 'commercial', label: 'Commercial' },
  { value: 'residential', label: 'Residential' },
  { value: 'farm_land', label: 'Farm Land' },
]

export const SHAPES = ['Regular', 'Irregular', 'Square', 'Rectangle']
export const FACING_DIRECTIONS = ['North', 'South', 'East', 'West', 'North-East', 'South-East', 'North-West', 'South-West']

export const DOCUMENT_TYPES = [
  { value: 'patta', label: 'Patta' },
  { value: 'chitta', label: 'Chitta' },
  { value: 'adangal', label: 'Adangal' },
  { value: 'fmb', label: 'FMB Sketch' },
  { value: 'title_deed', label: 'Title Deed' },
  { value: 'ec', label: 'Encumbrance Certificate' },
]

export const WHATSAPP_MESSAGE_TEMPLATE = (number: string) => {
  const msg = `Hi, I want to list my property on TN Nillam.\n\nProperty Type: [Commercial/Residential/Farm Land]\nLocation: [Address/District]\nArea: [Value + Unit]\nPrice: [Amount]\nGoogle Maps Link: [Link]\nMy Name: [Name]\nPhone: [Number]`
  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
}
