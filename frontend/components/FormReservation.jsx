import React from 'react'
import { useState } from 'react';
import axios from 'axios';
import { backendurl } from '../src/config';
const FormReservation = () => {
  const generateTimeSlot=()=>{
    const slots =[];
    for(let hour=9;hour<21;hour++){
      const startHour =hour %12===0 ? 12 : hour %12;
      const startPeriod = hour <12 ? 'AM' : 'PM';
      const endHour = (hour + 1) %12===0 ? 12 : (hour + 1) %12;
      const endPeriod = (hour + 1) <12 ? 'AM' : 'PM';
      slots.push(`${startHour}:00 ${startPeriod}-${endHour}:00 ${endPeriod}`);
    }
    return slots;
  }
    const [formdata ,setformdata]=useState({
        name:'',
        phone:'',
        email:'',
        date:'',
        time:'',
        guestCount:'1',
        guestDetails:''
    });
    const handlechange=(e)=>{
        setformdata({...formdata,[e.target.id]:e.target.value})
    };
    const handleSubmit=async(e) => {
      e.preventDefault();
      try {
        const response=await axios.post(`${backendurl}/api/reservation`,formdata)
        console.log(response)
      } catch (error) {
        console.error(error);
      }
      setformdata({
        name:'',
        phone:'',
        email:'',
        date:'',
        time:'',
        guestCount:'1',
        guestDetails:''
      })
    
    } 
return (
  <div className='flex justify-center items-center min-h-screen'>
<form className='bg-white p-6 rounded-xl shadow-lg w-full max-w-md' onSubmit={handleSubmit}>
   
    <input type='text' id='name' placeholder='enter you full name ' value={formdata.name} onChange={handlechange} className='w-full p-2 border  border-gray-300 rounded-lg focus:ring focus:ring-green-500' required  ></input>
    
    <input type='tel' id='phone' placeholder='enter your phone number' value={formdata.phone} onChange={handlechange }className='w-full p-2 border  border-gray-300 rounded-lg focus:ring focus:ring-green-500' required></input>
    <input type='email' id='email' placeholder='enter your email' value={formdata.email} onChange={handlechange}className='w-full p-2 border  border-gray-300 rounded-lg focus:ring focus:ring-green-500' required></input>
    <input type='date' id='date' placeholder='enter date' value={formdata.date} onChange={handlechange}className='w-full p-2 border  border-gray-300 rounded-lg focus:ring focus:ring-green-500' required></input>
    <input type='number' id='guestCount' min='1' placeholder='number of guests' value={formdata.guestCount} onChange={handlechange} className='w-full p-2 border border-gray-300 rounded-lg focus:ring focus:ring-green-500' required></input>
    <textarea id='guestDetails' placeholder='guest details (names, ages or notes)' value={formdata.guestDetails} onChange={handlechange} className='w-full p-2 border border-gray-300 rounded-lg focus:ring focus:ring-green-500' rows='3'></textarea>
    
   <select id='time' placeholder='enter time' value={formdata.time} onChange={handlechange}className='w-full p-2 border  border-gray-300 rounded-lg focus:ring focus:ring-green-500' required>
    <option value=''>Select Time</option>
    {generateTimeSlot().map((slot,index)=>(
      <option key={index} value={slot}>{slot}</option>
    ))}
   </select>


    <button type='submit'  className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Book Now</button>

      </form>
      </div>
  )
}

export default FormReservation;