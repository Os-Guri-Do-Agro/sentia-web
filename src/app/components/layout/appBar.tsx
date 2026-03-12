'use client'

import {Avatar, Dropdown, Label} from "@heroui/react";
import { ArrowRight, Settings, LayoutDashboard, User, Users, ChevronRight, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { colors } from '@/app/colors'

export default function Appbar() {

    const [profileActive, setProfileActive] = useState(false)

  return (
    <header className="h-16 flex items-center justify-end px-5" style={{ backgroundColor: colors.white }}>
    <Dropdown onOpenChange={setProfileActive}>
      <Dropdown.Trigger className="rounded-full">
        <div className="flex items-center gap-3">
        <Avatar size="sm">
          <Avatar.Image
            alt="Junior Garcia"
            src="https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg"
          />
          <Avatar.Fallback delayMs={600}>JD</Avatar.Fallback>
        </Avatar> 
        <span className="font-bold" style={{ color: colors.black }}>Luís</span>  
        {profileActive ? <ChevronDown /> : <ChevronRight />}
        </div>
      </Dropdown.Trigger>
      <Dropdown.Popover>
        <div className="px-3 pt-3 pb-1">
          <div className="flex items-center gap-2">
            <Avatar size="sm">
              <Avatar.Image
                alt="Jane"
                src="https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg"
              />
              <Avatar.Fallback delayMs={600}>JD</Avatar.Fallback>
            </Avatar>
            <div className="flex flex-col gap-0">
              <p className="text-sm leading-5 font-medium" style={{ color: colors.black }}>Luís Gustavo</p>
              <p className="text-xs leading-none text-muted">luisgustavo@gmail.com</p>
            </div>
          </div>
        </div>
        <Dropdown.Menu>
          <Dropdown.Item id="dashboard" textValue="Dashboard" className="flex justify-between">
            <Label style={{ color: colors.black }}>Dashboard</Label>
            <LayoutDashboard className="size-3.5 text-muted" />
          </Dropdown.Item>
          <Dropdown.Item id="profile" textValue="Profile" className="flex justify-between">
            <Label style={{ color: colors.black }}>Profile</Label>
            <User className="size-3.5 text-muted" />
          </Dropdown.Item>
          <Dropdown.Item id="settings" textValue="Settings">
            <div className="flex w-full items-center justify-between gap-2">
              <Label style={{ color: colors.black }}>Settings</Label>
              <Settings className="size-3.5 text-muted" />
            </div>
          </Dropdown.Item>
          <Dropdown.Item id="new-project" textValue="New project">
            <div className="flex w-full items-center justify-between gap-2">
              <Label style={{ color: colors.black }}>Create Team</Label>
              <Users className="size-3.5 text-muted" />
            </div>
          </Dropdown.Item>
          <Dropdown.Item id="logout" textValue="Logout" variant="danger">
            <div className="flex w-full items-center justify-between gap-2">
              <Label>Log Out</Label>
              <ArrowRight className="size-3.5 text-danger" />
            </div>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
    </header>
  )
}