import { create } from 'zustand';

export interface ChatUser {
  id: number;
  name: string;
}

const users: ChatUser[] = [
  { id: 1, name: 'Nimal Hjon' },
  { id: 2, name: 'Saman Perera' },
  { id: 3, name: 'Kamal Silva' },
  { id: 4, name: 'Sunil Fernando' },
  { id: 5, name: 'Anil Dias' },
  { id: 6, name: 'Rohan Jayawardena' },
  { id: 7, name: 'Amila Wickramasinghe' },
  { id: 8, name: 'Chathura Gunasekara' },
  { id: 9, name: 'Tharindu Liyanage' },
  { id: 10, name: 'Janith Senanayake' },
  { id: 11, name: 'Gayan Weerasinghe' },
  { id: 12, name: 'Lakshan Karunaratne' },
  { id: 13, name: 'Dilshan Rathnayake' },
  { id: 14, name: 'Kasun Amarasinghe' },
  { id: 15, name: 'Mahesh Perera' },
  { id: 16, name: 'Pradeep Wijesinghe' },
  { id: 17, name: 'Ruwan Ekanayake' },
  { id: 18, name: 'Isuru De Silva' },
  { id: 19, name: 'Thilina Samarasinghe' },
  { id: 20, name: 'Nuwan De Alwis' }
];

interface ChatStore {
  users: ChatUser[];
  getUserById: (id: number) => ChatUser | undefined; 
}

export const useChatStore = create<ChatStore>((set) => ({
  users: users,
  getUserById: (id) => {
    return users.find(user => user.id === id);
  },
}));
