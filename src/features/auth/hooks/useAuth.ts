import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginApi } from '../services/auth.api';

export function useAuth() {
  const router = useRouter();
  
  // State quản lý Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await loginApi(email, password);

      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify({
        id: data.id,                    
        fullName: data.fullName,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        role: 'CUSTOMER'               
      }));

      alert('Đăng nhập thành công!');
      router.push('/');
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { 
    email, setEmail, 
    password, setPassword, 
    loading, error, handleLogin 
  };
}