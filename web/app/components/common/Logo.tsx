import Image from 'next/image'
import React from 'react'
import logo from '../../../public/images/landing-page/trustline-logo.svg'

const Logo = () => {
  return (
    <div className='flex gap-2'>
        <Image src={logo} alt='trustline-logo' />
        <h1 className='text-[#18231D] font-semibold text-[16px]'>Trustline</h1>
    </div>
  )
}

export default Logo