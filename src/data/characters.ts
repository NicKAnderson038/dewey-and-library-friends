import type { Character } from '../lib/types'

export const characters: Character[] = [
  {
    id: 'dewey',
    name: 'Dewey',
    species: 'Snowshoe cat',
    role: 'Main guide',
    bio: 'Dewey is the library’s head greeter and your main guide. Named after a certain decimal system, he knows every corner of the building and believes no question is too small — especially the ones new staff are afraid to ask. His white paws have padded across every quest in this app, and he will happily walk each one with you as many times as you like.',
    voiceGender: 'female',
    art: 'snowshoe-cat',
  },
  {
    id: 'bearsley',
    name: 'Professor Bearsley',
    species: 'Polar bear',
    role: 'Cataloguing guide',
    bio: 'Professor Bearsley has catalogued everything from atlases of the Arctic to a single very lost cookbook. Wise, patient, and impossible to rush, he teaches the cataloguing quest: what to do when a title search comes up empty, and how keyword, author, and ISBN searches rescue the day.',
    voiceGender: 'male',
    art: 'polar-bear',
  },
  {
    id: 'fidget',
    name: 'Fidget',
    species: 'Ferret',
    role: 'Holds guide',
    bio: 'Fidget hoards bookmarks, ribbons, and — professionally — holds. Nobody knows the holds shelf like this ferret: where requested books wait, how long they wait, and what to do when the patron finally arrives. If a hold can be placed, Fidget has already placed it twice.',
    voiceGender: 'female',
    art: 'ferret',
  },
  {
    id: 'fern',
    name: 'Fern',
    species: 'Small fox',
    role: 'Patron lookup guide',
    bio: 'Fern the fox can find any patron record in seconds, even when the name is spelled three different ways. She guides the patron lookup quest and shares her tricks for searching by name fragments, card numbers, and the details people actually remember about themselves.',
    voiceGender: 'female',
    art: 'fox',
  },
  {
    id: 'wren',
    name: 'Wren',
    species: 'Wolf',
    role: 'Check-out guide',
    bio: 'Wren the wolf runs the circulation desk like a friendly pack leader: calm, organised, and always watching the queue. She guides the check-out quest, from scanning the card to spotting the alert that means “pause and read this before you click.”',
    voiceGender: 'male',
    art: 'wolf',
  },
  {
    id: 'nocturne',
    name: 'Nocturne',
    species: 'Black cat',
    role: 'Check-in guide',
    bio: 'Nocturne works the returns cart on the evening shift and has seen every surprise a returned book can hide — including the one that is secretly on hold for someone else. She guides the check-in quest and its famous hold trap.',
    voiceGender: 'female',
    art: 'black-cat',
  },
  {
    id: 'hazel',
    name: 'Hazel',
    species: 'Bushy-tailed tree squirrel',
    role: 'Stacks explorer',
    bio: 'Hazel knows the stacks by heart and by tail-length. She pops up between quests with shelving tips, call-number shortcuts, and encouragement. If you ever feel lost between the shelves, follow the sound of happy chattering.',
    voiceGender: 'female',
    art: 'squirrel',
  },
]

export const characterById = (id: string): Character => {
  const found = characters.find((c) => c.id === id)
  if (!found) throw new Error(`Unknown character: ${id}`)
  return found
}
