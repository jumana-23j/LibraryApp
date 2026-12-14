import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import * as ENV from "../config";
import { updateUserProfile } from "./UserSlice";



const initialState = {
  allUsers: [], // all the registered users (used by the admin)
  status: "idle",
  iserror: null,
};

export const getUsers = createAsyncThunk("user/getUsers", async () => {
  try {
    const response = await axios.get(`${ENV.SERVER_URL}/getUsers`);
    return response.data.users;
    //console.log(response);
  } catch (error) {
    console.log(error);
  }
});

export const deleteUser = createAsyncThunk(
  "manageUser/deleteUser",
  async (id) => {
    try {
      const response = await axios.delete(`${ENV.SERVER_URL}/deleteUser/${id}`);
      return id;
    } catch (error) {
      console.log(error);
    }
  }
);

export const manageUserSlice = createSlice({
  name: "allUsers", //name of the state
  initialState, // initial value of the state
  reducers: { reset: () => initialState },
  extraReducers: (builder) => {
   //Asynchronous actions that update the state directly,
    builder
      .addCase(getUsers.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Update the state with fetched posts
        //console.log(action.payload);
        state.allUsers = action.payload;
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.status = "failed";
        state.iserror = action.error.message;
      })

      .addCase(deleteUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.allUsers = state.allUsers.filter(
          (user) => user._id !== action.payload
        );
      })
      .addCase(deleteUser.rejected, (state) => {
        state.status = "failed";
      })
      // keep the table up to date after the admin updates a user
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        if (action.payload) {
          const index = state.allUsers.findIndex(
            (u) => u._id === action.payload._id
          );
          if (index !== -1) state.allUsers[index] = action.payload;
        }
      });
  },
});

export const { reset } = manageUserSlice.actions;

export default manageUserSlice.reducer;
