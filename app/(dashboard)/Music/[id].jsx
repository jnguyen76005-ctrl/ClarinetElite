import { StyleSheet, View, Text, Alert } from 'react-native'
import { useState, useEffect } from 'react'
import { useMusicNote } from '../../../hooks/useMusicNote'
import { Colors } from "../../../constants/Colors"
import { useRouter, useLocalSearchParams } from 'expo-router'

// themed components
import ThemedText from "../../../components/ThemedText"
import ThemedView from "../../../components/ThemedView"
import ThemedCard from "../../../components/ThemedCard"
import Spacer from "../../../components/Spacer"
import ThemedButton from "../../../components/ThemedButton"
import ThemedLoader from "../../../components/ThemedLoader"

const MusicNoteDetails = () => {
  const [MusicNote, setMusicNote] = useState(null)

  const [error, setError] = useState(null)
const [deleting, setDeleting] = useState(false)

  const { id } = useLocalSearchParams()
  console.log("Selected Music Note ID:", id)
  const { fetchMusicNoteById, deleteMusicNote } = useMusicNote()
  const router = useRouter()

 const handleDelete = async () => {

    if (deleting) return

    setDeleting(true)

    try {

        await deleteMusicNote(id)
        router.replace('/MusicNotes')

    } catch (error) {

        Alert.alert(
            'Unable to delete note',
            error.message || 'Please try again.'
        )

    } finally {

        setDeleting(false)
    }
}
useEffect(() => {

    let active = true

    setMusicNote(null)
    setError(null)

    if (typeof id !== 'string') {
        setError('Music note not found')
        return
    }

    fetchMusicNoteById(id)
        .then(note => {
            if (active) {
                setMusicNote(note)
            }
        })
        .catch(error => {
            if (active) {
                setError(error.message || 'Unable to load note')
            }
        })

    return () => {
        active = false
    }

}, [id, fetchMusicNoteById])

if (error) {
    return (
        <ThemedView safe={true} style={styles.container}>

            <ThemedText>{error}</ThemedText>

            <ThemedButton
                onPress={() => router.replace('/MusicNotes')}
            >
                <Text style={{ color: '#fff' }}>
                    Back to Music Notes
                </Text>
            </ThemedButton>

        </ThemedView>
    )
}

  if (!MusicNote) {
    return (
      <ThemedView safe={true} style={styles.container}>
        <ThemedLoader />
      </ThemedView>
    )
  }

  return (
    <ThemedView safe={true} style={styles.container}>
      <ThemedCard style={styles.card}>
        <ThemedText style={styles.title}>{MusicNote.title}</ThemedText>
        <ThemedText>Written by {MusicNote.author}</ThemedText>
        <Spacer />

        <ThemedText title={true}>MusicNote description:</ThemedText>
        <Spacer height={10} />

        <ThemedText>{MusicNote.description}</ThemedText>
      </ThemedCard>

     <ThemedButton

    onPress={handleDelete}
    disabled={deleting}
    style={styles.delete}
>

    <Text style={{ color: '#fff', textAlign: 'center' }}>
        {deleting ? 'Deleting...' : 'Delete MusicNote'}
    </Text>

</ThemedButton>
    </ThemedView>
  )
}

export default MusicNoteDetails

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
  },
  title: {
    fontSize: 22,
    marginVertical: 10,
  },
  card: {
    margin: 20
  },
  delete: {
    marginTop: 40,
    backgroundColor: Colors.warning,
    width: 200,
    alignSelf: "center",
  },
})