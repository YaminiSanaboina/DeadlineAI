import create from 'zustand'

type UIState = { modalTaskId?: string | null; setModal: (id?: string|null) => void }
export const useUIStore = create<UIState>((set) => ({ modalTaskId: null, setModal: (id) => set({ modalTaskId: id ?? null }) }))
