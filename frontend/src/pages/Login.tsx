import { Link } from 'react-router-dom'
import React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { signInUser } from '../../actions/user.action'
import { useAuth } from '../context/useAuth'

function Login() {
  const { authenticate } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setLoading] = useState(false)
  const handleSubmit =  async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try{
      const response  = await signInUser(formData);
      authenticate(response.data)
      navigate('/', { replace: true })
    }catch(error: unknown){
      const message = axios.isAxiosError<{ message?: unknown }>(error) &&
        typeof error.response?.data?.message === 'string'
        ? error.response.data.message
        : error instanceof Error ? error.message : 'Unable to log in. Please try again.'
      alert(message);
      console.error('Error logging in user:', error);
    } finally {
      setLoading(false)
    }
  }
  return (
    <section className="mx-auto grid min-h-[calc(100vh-83px)] w-[min(1120px,calc(100%-64px))] place-items-center bg-[radial-gradient(ellipse_at_50%_45%,#f2efe4_0%,#fbfaf6_65%)] py-[55px_65px] max-[700px]:min-h-[calc(100vh-122px)] max-[700px]:w-[min(100%-36px,540px)] max-[700px]:py-[35px_40px]">
      <div className="w-full max-w-[440px] rounded-[5px] border border-line bg-white/60 px-11 py-[42px] shadow-[0_14px_40px_rgba(53,48,34,0.04)] max-[700px]:px-6 max-[700px]:py-8">
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase leading-[1.5] tracking-[1.15px] text-[#707166]">
          <span className="size-[7px] rounded-full bg-orange" />
          Welcome back
        </span>
        <h1 className="my-4 font-display text-[39px] font-medium leading-[1.08] tracking-[-1px] text-ink">
          Your next chapter<br />starts <em className="font-medium text-green">here.</em>
        </h1>
        <p className="mb-[26px] text-[12px] leading-[1.7] text-muted">Log in to pick up where you left off.</p>
        <form className="flex flex-col gap-[9px]" onSubmit={handleSubmit}>

          <label className="mt-2 text-[11px] font-semibold text-[#4a4b43]" htmlFor="login-email">Email address</label>
          <input 
            className="min-h-[45px] w-full rounded-[3px] border border-[#e3e0d8] bg-[#fffefa] px-3 text-xs text-ink outline-none placeholder:text-[#aaa99f] focus:border-[#7a927f] focus:ring-[3px] focus:ring-green/10" 
            id="login-email" 
            name="email" 
            type="email" 
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            autoComplete="email" 
            placeholder="you@example.com" 
            required
          />

          <label className="mt-2 text-[11px] font-semibold text-[#4a4b43]" htmlFor="login-password">Password</label>
          <input className="min-h-[45px] w-full rounded-[3px] border border-[#e3e0d8] bg-[#fffefa] px-3 text-xs text-ink outline-none placeholder:text-[#aaa99f] focus:border-[#7a927f] focus:ring-[3px] focus:ring-green/10"
            id="login-password" 
            name="password" 
            type="password" 
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            autoComplete="current-password" 
            placeholder="Your password" 
            maxLength={15}
            required 
          />

          <button className="mt-[13px] inline-flex min-h-[50px] w-full items-center justify-center gap-[18px] rounded bg-green px-[23px] text-[13px] font-semibold text-white transition duration-150 hover:-translate-y-px hover:bg-[#203a2c]" 
          type="submit"
          disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Log in'}<span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="mb-0 mt-[22px] text-center text-[11px] text-muted">
          New to BookHouse? <Link className="font-bold text-green" to="/signup">Create an account</Link>
        </p>
      </div>
    </section>
  )
}

export default Login
