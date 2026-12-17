import {Alert, Modal, Pressable, StyleSheet, Text, useColorScheme, View, Linking} from 'react-native'
import { useState } from 'react'
import { useUser } from '../../hooks/useUser'

import Spacer from '../../components/Spacer'
import ThemedText from '../../components/ThemedText'
import ThemedView from '../../components/ThemedView'
import ThemedButton from '../../components/ThemedButton'
import { Colors } from '../../constants/Colors'
import { Link } from 'expo-router'
const Profile = () => {
  const { logout, deleteAccount, user } = useUser()

  const [aboutVisible, setAboutVisible] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const colorScheme = useColorScheme()
  const theme = Colors[colorScheme] ?? Colors.light

const confirmDeleteAccount = () => {
    Alert.alert(
        'Delete Account and Data',
        'This will permanently delete your guest account and all your saved music notes. This cannot be undone.',
        [
            {
                text: 'Cancel',
                style: 'cancel'
            },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    if (deleting) return

                    setDeleting(true)

                    try {
                        await deleteAccount()

                        Alert.alert(
                            'Account Deleted',
                            'Your account and saved data have been deleted.'
                        )

                    } catch (error) {
                        Alert.alert(
                            'Deletion Failed',
                            error.message || 'Please try again.'
                        )

                    } finally {
                        setDeleting(false)
                    }
                }
            }
        ]
    )
}

  return (
    <ThemedView style={styles.container}>

      <ThemedText title={true} style={styles.heading}>
        Welcome, {user?.name || user?.email || 'Musician'}!
      </ThemedText>

      <Spacer />

      <ThemedText>
        Stay in time and Stay in tune!
      </ThemedText>

      <Spacer />

<ThemedButton
    onPress={() =>
        Linking.openURL('https://github.com/jnguyen76005-ctrl/ClarinetElite/blob/main/privacy.html')
    }
>
    <Text style={styles.buttonText}>
        Privacy Policy
    </Text>
</ThemedButton>

      <ThemedButton
        onPress={() => setAboutVisible(true)}
        accessibilityRole="button"
      >
        <Text style={styles.aboutButtonText}>
          About this App Right Now
        </Text>
      </ThemedButton>

  
      <Modal
        animationType="fade"
        transparent={true}
        visible={aboutVisible}
        onRequestClose={() => setAboutVisible(false)}
      >
        <View style={styles.modalContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close about dialog"
            style={styles.backdrop}
            onPress={() => setAboutVisible(false)}
          />

          <View
            style={[
              styles.modalCard,
              { backgroundColor: theme.uiBackground }
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close about dialog"
              onPress={() => setAboutVisible(false)}
              style={styles.closeButton}
            >
              <Text
                style={[
                  styles.closeText,
                  { color: theme.title }
                ]}
              >
                ×
              </Text>
            </Pressable>

            <ThemedText title style={styles.modalTitle}>
              About this released app
            </ThemedText>

            <ThemedText style={styles.modalMessage}>
              HI, this is Jayden Nguyen here! This is a Clarinet
              app that I've been working on. Learning react/expo
              does take time. Thank you to everyone who is
              seeing this message. It means a lot.
              Thanks for downloading this app.
            </ThemedText>

            <Spacer height={5} />

            <ThemedText title={true} style={styles.modalMessage}>
              App Features So Far!
            </ThemedText>

            <Spacer height={5} />

            <ThemedText style={styles.modalMessage}>
              • A Notes Feature For Music
            </ThemedText>

            <Spacer height={5} />

            <ThemedText style={styles.modalMessage}>
              • A Tuner
            </ThemedText>

            <Spacer height={5} />

            <ThemedText style={styles.modalMessage}>
              • A Metronome
            </ThemedText>



          </View>
        </View>
      </Modal>
<Link href="/" style={styles.homeButton}>
    <ThemedText>Back to Home</ThemedText>
</Link>

{user && (
    <ThemedButton
        onPress={confirmDeleteAccount}
        disabled={deleting}
        style={styles.deleteButton}
    >
        <Text style={styles.buttonText}>
            {deleting
                ? 'Deleting...'
                : 'Delete Account and Data'}
        </Text>
    </ThemedButton>
)}

    </ThemedView>
  )
}

export default Profile

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heading: {
    fontWeight: 'bold',
    fontSize: 18,
    textAlign: 'center',
  },
  aboutButtonText: {
    color: '#f2f2f2',
  },
  buttonText: {
    color: '#f2f2f2',
  },
  deleteButton: {
    backgroundColor: '#c62828',
    marginTop: 15,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 12,
    padding: 24,
    paddingTop: 48,
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  closeText: {
    fontSize: 30,
    lineHeight: 34,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  modalMessage: {
    fontSize: 16,
    lineHeight: 24,
  },
})
