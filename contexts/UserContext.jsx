// Context = shared information that components udnerneath it can access 
import { createContext, useEffect, useState, useRef, useCallback } from 'react'
import { account, functions } from '../lib/appwrite'
import { ID } from 'react-native-appwrite'


// createContext() is a context object

//but it is basically a function with properties: Provider: and Consumer:
// createContext() creates a channel, not the actual user
export const UserContext = createContext()
const DELETE_ACCOUNT_FUNCTION_ID = 'delete-account'

//explain this in them most teachable and detailed way possible for someone who is learnign React Native and Appwrite for the first time and is a new coder. 
// is just a Reach component whose job is  to hold authentication state/functions


export function UserProvider( { children } ) {
    const [user, setUser] = useState(null)
    const [authChecked, setAuthChecked] = useState(false)

    const sessionRequest = useRef(null)

    // Only create a guest account when Music Notes needs one.
    const ensureUser = useCallback(async () => {
        if (sessionRequest.current) return sessionRequest.current
        const request = (async () => {
            try {
                let current
                try {
                    current = await account.get()
                } catch (error) {
                    if (Number(error.code) !== 401) throw error
                    await account.createAnonymousSession()
                    current = await account.get()
                }
                setUser(current)
                return current
            } finally {
                setAuthChecked(true)
            }
        })()
        sessionRequest.current = request
        try {
            return await request
        } finally {
            sessionRequest.current = null
        }
    }, [])

    async function login(email, password) {
       try {
            await account.createEmailPasswordSession({email, password})
            const response = await account.get() 
            setUser(response)
        } catch (error){
            throw Error (error.message)
        }
    }
// number 24 resumed tmrw
     async function register(email, password) {
        try {
            await account.create({userId: ID.unique(), email, password})
            await login(email, password)
        } catch (error){
            throw Error (error.message)
        }
    }

     async function logout() {
        await account.deleteSession({ sessionId: 'current' })
        setUser(null)
    }
async function deleteAccount() {
    try {
      const result = await functions.createExecution({
        functionId: DELETE_ACCOUNT_FUNCTION_ID,
        async: false
      })

      let response

      try {
        response = JSON.parse(result.responseBody || '{}')
      } catch {
        throw new Error('Invalid response from the server')
      }

      if (
        result.status !== 'completed' ||
        result.responseStatusCode !== 200 ||
        response.success !== true
      ) {
        throw new Error(
          response.message || 'Failed to delete account'
        )
      }

      // Account was deleted successfully
      setUser(null)

    } catch (error) {
      throw new Error(
        error.message || 'Unable to delete account'
      )
    }
  }

    useEffect(() => {
        // Restore a previous session, without requiring one to use the app.
        let active = true
        account.get()
            .then(response => {
                if (active && !sessionRequest.current) setUser(previous => previous || response)
            })
            .catch(() => {})
            .finally(() => {
                if (active) setAuthChecked(true)
            })
        return () => { active = false }
    }, [])

    // value = {{ users, login, register, logout }} is the onject being shared with those children
    return (
        <UserContext.Provider value={{ user, login, register, logout, deleteAccount, authChecked, ensureUser, name: user?.name, email: user?.email }}>
            {children}
        </UserContext.Provider>
    )
}