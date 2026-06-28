import { useEffect } from 'react'

export default function useRealtime(collection: string, cb: (data: any) => void) {
  useEffect(() => {
    // mock subscribe and call callback with sample data
    const data = []
    cb(data)
    return () => { /* cleanup */ }
  }, [collection, cb])
}
