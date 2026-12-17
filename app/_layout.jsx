import { Stack } from 'expo-router'
import { useColorScheme } from 'react-native'
import { Colors } from '../constants/Colors'
import { StatusBar } from 'expo-status-bar'
import { UserProvider } from '../contexts/UserContext'
import { MusicNoteProvider } from '../contexts/MusicNoteContext'

const RootLayout = () => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light

    console.log("UserProvider:", UserProvider)
    console.log("MusicNoteProvider:", MusicNoteProvider)
    console.log("StatusBar:", StatusBar)
    console.log("Stack:", Stack)

    return (
        <UserProvider>
            <MusicNoteProvider>

                <StatusBar style="auto" />

                <Stack screenOptions={{
                    headerStyle: {
                        backgroundColor: theme.navBackground
                    },
                    headerTintColor: theme.text,
                }}>

                    <Stack.Screen
                        name="(dashboard)"
                        options={{ headerShown: false }}
                    />

                    <Stack.Screen
                        name="index"
                        options={{
                            title: 'Home',
                            headerShown: false
                        }}
                    />

                    <Stack.Screen
                        name="Music/[id]" 
                        options={{
                        title: 'Music Note',
                        headerShown: true,
                        headerBackButtonDisplayMode: 'minimal'
                        }}
                    />

                </Stack>

            </MusicNoteProvider>
        </UserProvider>
    )
}

export default RootLayout