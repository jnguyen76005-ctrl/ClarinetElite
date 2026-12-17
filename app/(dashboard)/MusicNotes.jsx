import {
    StyleSheet,
    FlatList,
    Pressable,
    ActivityIndicator,
    Text
} from 'react-native'

import { useMusicNote } from '../../hooks/useMusicNote'
import { Colors } from '../../constants/Colors'

import Spacer from '../../components/Spacer'
import ThemedText from '../../components/ThemedText'
import ThemedView from '../../components/ThemedView'
import ThemedCard from '../../components/ThemedCard'
import ThemedButton from '../../components/ThemedButton'

import { useRouter, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'

const MusicNotes = () => {

    const { MusicNote, fetchMusicNote } = useMusicNote()

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [retry, setRetry] = useState(0)

    const router = useRouter()

    useFocusEffect(useCallback(() => {

        let active = true

        setLoading(true)
        setError(null)

        fetchMusicNote()
            .catch(error => {
                if (active) {
                    setError(
                        error.message || 'Unable to load notes'
                    )
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false)
                }
            })

        return () => {
            active = false
        }

    }, [fetchMusicNote, retry]))

    return (
        <ThemedView style={styles.container} safe={true}>

            <Spacer />

            <ThemedText title={true} style={styles.heading}>
                Your Music Notes List
            </ThemedText>

            <Spacer />

            {loading && <ActivityIndicator />}

            {error && (
                <ThemedView>

                    <ThemedText>{error}</ThemedText>

                    <ThemedButton
                        onPress={() => setRetry(value => value + 1)}
                    >
                        <Text style={{ color: '#fff' }}>
                            Retry
                        </Text>
                    </ThemedButton>

                </ThemedView>
            )}

            <FlatList
                data={MusicNote}

                ListEmptyComponent={
                    !loading && !error ? (
                        <ThemedText style={{ textAlign: 'center' }}>
                            No notes yet. Use Create to add one.
                        </ThemedText>
                    ) : null
                }

                keyExtractor={item => item.$id}

                contentContainerStyle={styles.list}

                renderItem={({ item }) => (
                   <Pressable
             onPress={() => router.push({
                  pathname: '/(dashboard)/Music/[id]',
                  params: { id: item.$id }
                                          })}
>
                        <ThemedCard style={styles.card}>

                            <ThemedText style={styles.title}>
                                {item.title}
                            </ThemedText>

                            <ThemedText>
                                Composed by {item.author}
                            </ThemedText>

                        </ThemedCard>
                    </Pressable>
                )}
            />

        </ThemedView>
    )
}

export default MusicNotes

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
  },
  heading: {
    fontWeight: "bold",
    fontSize: 18,
    textAlign: "center",
  },
  list: {
    marginTop: 40
  },
  card: {
    width: "90%",
    marginHorizontal: "5%",
    marginVertical: 10,
    padding: 10,
    paddingLeft: 14,
    borderLeftColor: Colors.primary,
    borderLeftWidth: 4
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
})