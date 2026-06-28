import create from 'zustand'

type State = { sidebarOpen: boolean; toggle: () => void }
export const useStore = create<State>((set) => ({ sidebarOpen: true, toggle: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })) }))
