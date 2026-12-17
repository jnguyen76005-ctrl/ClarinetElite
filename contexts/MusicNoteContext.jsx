import {
    createContext,
    useState,
    useEffect,
    useCallback,
    useRef
} from 'react'

import { databases } from '../lib/appwrite'
import { ID, Permission, Role, Query } from 'react-native-appwrite'
import { useUser } from '../hooks/useUser'

const DATABASE_ID = "6ab9fd530008641d2e3c"
const COLLECTION_ID = "6ab9fd9f0029dd49ef80"

const collection = {
    databaseId: DATABASE_ID,
    collectionId: COLLECTION_ID
}

export const MusicNoteContext = createContext()

export function MusicNoteProvider({ children }) {

    const [MusicNote, setMusicNote] = useState([])
    const { user, ensureUser } = useUser()

    const userId = user?.$id
    const owner = useRef(null)
    const revision = useRef(0)

    // Clear notes when the user changes
    useEffect(() => {
        if (owner.current !== userId) {
            owner.current = userId
            revision.current += 1
            setMusicNote([])
        }
    }, [userId])

    // Retrieve or create an anonymous user
    const getOwner = useCallback(async () => {
        const current = await ensureUser()

        if (owner.current !== current.$id) {
            owner.current = current.$id
            revision.current += 1
            setMusicNote([])
        }

        return current.$id
    }, [ensureUser])

    // Fetch all Music Notes
    const fetchMusicNote = useCallback(async () => {

        const id = await getOwner()
        const request = ++revision.current
        const documents = []

        let cursor

        do {
            const response = await databases.listDocuments({
                ...collection,
                queries: [
                    Query.equal('userId', id),
                    Query.orderDesc('$createdAt'),
                    Query.limit(100),
                    ...(cursor ? [Query.cursorAfter(cursor)] : [])
                ]
            })

            documents.push(...response.documents)

            if (response.documents.length < 100) break

            cursor =
                response.documents[
                    response.documents.length - 1
                ].$id

        } while (cursor)

        if (
            owner.current === id &&
            revision.current === request
        ) {
            setMusicNote(documents)
        }

        return documents

    }, [getOwner])

    // Fetch an individual Music Note
    const fetchMusicNoteById = useCallback(async (documentId) => {

        const id = await getOwner()

        const note = await databases.getDocument({
            ...collection,
            documentId
        })

        if (note.userId !== id) {
            throw new Error('Music note not found')
        }

        return note

    }, [getOwner])

    // Create a Music Note
    const createMusicNote = useCallback(async (data) => {

        const id = await getOwner()

        const note = await databases.createDocument({
            ...collection,
            documentId: ID.unique(),

            data: {
                ...data,
                userId: id
            },

            permissions: [
                Permission.read(Role.user(id)),
                Permission.update(Role.user(id)),
                Permission.delete(Role.user(id))
            ]
        })

        if (owner.current === id) {
            revision.current += 1

            setMusicNote(previous => [
                note,
                ...previous.filter(
                    item => item.$id !== note.$id
                )
            ])
        }

        return note

    }, [getOwner])

    // Delete a Music Note
    const deleteMusicNote = useCallback(async (documentId) => {

        const id = await getOwner()

        await databases.deleteDocument({
            ...collection,
            documentId
        })

        if (owner.current === id) {
            revision.current += 1

            setMusicNote(previous =>
                previous.filter(
                    item => item.$id !== documentId
                )
            )
        }

    }, [getOwner])

    return (
        <MusicNoteContext.Provider value={{
            MusicNote,
            fetchMusicNote,
            fetchMusicNoteById,
            createMusicNote,
            deleteMusicNote
        }}>
            {children}
        </MusicNoteContext.Provider>
    )
}