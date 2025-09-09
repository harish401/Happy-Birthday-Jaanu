import React from 'react'

export default function SideBar() {
    const MenuItems ={
        Home : 'Welcome Home',
        About : 'Welcome About',
        Conract : 'Welcome Contact'
    }
    const [Active , setActive] = useState('')
    const [WidthOf, setWidthOf] = useState()

  return (
    <div className = "flex h-screen overflow-hidden">
    <div className = "bg-green-100 p-3 shadow-lg relative">
<h1>SideBar</h1>
    </div>
    </div>
  )
}
