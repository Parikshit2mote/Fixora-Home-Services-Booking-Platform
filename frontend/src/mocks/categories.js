import {
  BrushCleaning,
  AirVent,
  Droplets,
  Zap,
  Hammer,
  PaintRoller
} from 'lucide-react'

export const categories = [
  {
    id: 'cleaning',
    name: 'Home Cleaning',
    example: 'Bathroom deep cleaning',
    icon: BrushCleaning,
    color: '#157864',
    backgroundColor: '#E6F4EF'
  },

  {
    id: 'appliance',
    name: 'Appliance Repair',
    example: 'AC repair and washing machine service',
    icon: AirVent,
    color: '#276FCD',
    backgroundColor: '#EAF2FF'
  },

  {
    id: 'plumbing',
    name: 'Plumbing',
    example: 'Tap repair and pipe leaks',
    icon: Droplets,
    color: '#8357BD',
    backgroundColor: '#F2ECFC'
  },

  {
    id: 'electrical',
    name: 'Electrical',
    example: 'Ceiling fan and switch repair',
    icon: Zap,
    color: '#CA7905',
    backgroundColor: '#FFF4DC'
  },

  {
    id: 'carpentry',
    name: 'Carpentry',
    example: 'Furniture assembly and door repair',
    icon: Hammer,
    color: '#AE5831',
    backgroundColor: '#FAEEE7'
  },

  {
    id: 'painting',
    name: 'Painting',
    example: 'Interior wall painting',
    icon: PaintRoller,
    color: '#D54A74',
    backgroundColor: '#FDEAF1'
  }
]