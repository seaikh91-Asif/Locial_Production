import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '../../api/axios.js'
import toast from 'react-hot-toast'

const initialState = {
    value: null
}

export const fetchUser = createAsyncThunk('user/fetchUser', async (token) => {
    const { data } = await api.get('/api/user/data', {
        headers: { Authorization: `Bearer ${token}` }
    })
    return data.success ? data.user : null
})

export const updateUser = createAsyncThunk('user/update', async ({ userData, token }) => {
    try {
        const { data } = await api.post('/api/user/update', userData, {
            headers: { Authorization: `Bearer ${token}` },
            timeout: 60000, // 60 second por request cancel hoye error dekhabe
        })

        if (data.success) {
            toast.success(data.message)
            return data.user
        }

        toast.error(data.message)
    } catch (error) {
        toast.error(
            error.code === 'ECONNABORTED'
                ? 'Upload timed out. Please try a smaller photo or check your network.'
                : error.message
        )
    }

    return null
})

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchUser.fulfilled, (state, action) => {
                state.value = action.payload
            })
            .addCase(updateUser.fulfilled, (state, action) => {
                if (action.payload) {
                    state.value = action.payload
                }
            })
    }
})



export default userSlice.reducer