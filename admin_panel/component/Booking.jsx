import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendurl } from '../src/config';

function Booking({ token, account, onLogout }){

 const [bookings , setBookings] = useState([]);
 const [loading , setloading] = useState(true);
 const [error , seterror] = useState(false);
 const [deleteloading , setdeleteloading] = useState(null);
 const [accounts, setAccounts] = useState([]);
 const [accountLoading, setAccountLoading] = useState(false);
 const [statusUpdatingId, setStatusUpdatingId] = useState(null);
 const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'receptionist',
 });
 const [createLoading, setCreateLoading] = useState(false);

 const getbookings = async () => {
    try {
        const response = await axios.get(`${backendurl}/api/reservation`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        setBookings(response.data)
        setloading(false);

    } catch (error) {
        seterror(true);
        console.log(error);
        setloading(false); 
    }
 }

const deletebooking = async(id)=>{
    try {
        setdeleteloading(id);
        await axios.delete(`${backendurl}/api/reservation/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        setBookings(bookings.filter((b)=>b._id !== id)); 
        setdeleteloading(null);
    } catch (error) {
        alert("failed to delete booking");
        console.log(error);
        setdeleteloading(null);
    }
}

const getAccounts = async () => {
    if (account?.role !== 'admin') return;

    try {
        setAccountLoading(true);
        const response = await axios.get(`${backendurl}/api/accounts`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        setAccounts(response.data);
        setAccountLoading(false);
    } catch (err) {
        console.log(err);
        setAccountLoading(false);
    }
};

const updateAccountStatus = async (id, shouldActivate) => {
    try {
        setStatusUpdatingId(id);
        const endpoint = shouldActivate ? 'activate' : 'deactivate';
        await axios.patch(
            `${backendurl}/api/accounts/${id}/${endpoint}`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setAccounts((prev) => prev.map((acc) => (
            acc._id === id ? { ...acc, isActive: shouldActivate } : acc
        )));
        setStatusUpdatingId(null);
    } catch (err) {
        alert(err?.response?.data?.message || 'Failed to update account status');
        setStatusUpdatingId(null);
    }
};

const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateForm((prev) => ({ ...prev, [name]: value }));
};

const createAccount = async (e) => {
    e.preventDefault();
    try {
        setCreateLoading(true);
        const response = await axios.post(
            `${backendurl}/api/accounts`,
            createForm,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setAccounts((prev) => [response.data.account, ...prev]);
        setCreateForm({
            name: '',
            email: '',
            password: '',
            role: 'receptionist',
        });
        setCreateLoading(false);
    } catch (err) {
        alert(err?.response?.data?.message || 'Failed to create account');
        setCreateLoading(false);
    }
};
useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getbookings();
    getAccounts();
}, [token])
if (loading) return <p>loading bookings</p>
if (error) return <p>bookings loading failed</p>

return (
    <div className='w-full p-6'>
        <div className='flex justify-between items-center mb-4'>
            <div>
                <h1 className='text-2xl font-bold'>Bookings</h1>
                <p className='text-sm text-gray-600'>Signed in as {account?.name} ({account?.role})</p>
            </div>
            <button onClick={onLogout} className='bg-gray-200 px-4 py-2 rounded-lg'>Logout</button>
        </div>
        {bookings.length===0 ? (<p>no bookings found</p>)
        :(
            bookings.map((b)=>(
            <div className="w-full bg-blue-100 p-4 rounded-lg flex justify-between items-center" key={b._id || b.id}>
                <div>
                <p> 
                    <strong>{b.name}</strong> has booked a room on {''}
                    <strong>{b.date}</strong> at {''}
                    <strong>{b.time}</strong>
                    <br/>
                    <strong>Guests:</strong> {b.guestCount || 1}
                    <br/>
                    <strong>Guest details:</strong> {b.guestDetails ? b.guestDetails : 'N/A'}
                    <br/>
                    <strong>phone Number:</strong> {b.phone}
                    <br/>
                    <strong>email:</strong> {b.email}
                    
                </p>
                </div>
                <button onClick={()=>deletebooking(b._id || b.id)} className='bg-red-500 text-white px-4 py-2 rounded-lg'
                 disabled={deleteloading=== (b._id || b.id)}>{deleteloading===(b._id || b.id) ? "deleting..." : "Delete"}</button>
                
            </div>
            ))
        )}

        {account?.role === 'admin' && (
            <div className='mt-10'>
                <h2 className='text-xl font-bold mb-3'>User Accounts</h2>

                <form onSubmit={createAccount} className='grid md:grid-cols-4 gap-2 bg-white border rounded-lg p-3 mb-4'>
                    <input
                        name='name'
                        value={createForm.name}
                        onChange={handleCreateChange}
                        placeholder='Full name'
                        className='border rounded px-2 py-2'
                        required
                    />
                    <input
                        name='email'
                        type='email'
                        value={createForm.email}
                        onChange={handleCreateChange}
                        placeholder='Email'
                        className='border rounded px-2 py-2'
                        required
                    />
                    <input
                        name='password'
                        type='password'
                        value={createForm.password}
                        onChange={handleCreateChange}
                        placeholder='Temp password'
                        className='border rounded px-2 py-2'
                        required
                    />
                    <div className='flex gap-2'>
                        <select
                            name='role'
                            value={createForm.role}
                            onChange={handleCreateChange}
                            className='border rounded px-2 py-2 w-full'
                        >
                            <option value='receptionist'>Receptionist</option>
                            <option value='user'>User</option>
                        </select>
                        <button
                            type='submit'
                            className='bg-blue-600 text-white rounded px-3 py-2'
                            disabled={createLoading}
                        >
                            {createLoading ? 'Creating...' : 'Create'}
                        </button>
                    </div>
                </form>

                {accountLoading ? (
                    <p>Loading accounts...</p>
                ) : (
                    <div className='space-y-3'>
                        {accounts.map((acc) => (
                            <div key={acc._id} className='border rounded-lg p-3 bg-white flex items-center justify-between'>
                                <div>
                                    <p className='font-semibold'>{acc.name}</p>
                                    <p className='text-sm text-gray-600'>{acc.email}</p>
                                    <p className='text-xs text-gray-500'>Role: {acc.role} | Status: {acc.isActive ? 'active' : 'deactivated'}</p>
                                </div>
                                <button
                                    className={`px-3 py-2 rounded text-white ${acc.isActive ? 'bg-red-500' : 'bg-green-600'}`}
                                    disabled={statusUpdatingId === acc._id}
                                    onClick={() => updateAccountStatus(acc._id, !acc.isActive)}
                                >
                                    {statusUpdatingId === acc._id
                                        ? 'Updating...'
                                        : acc.isActive
                                            ? 'Deactivate'
                                            : 'Activate'}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}
    </div>
)

}
export default Booking;
