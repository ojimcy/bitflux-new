import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Button } from '@/components/ui/button'
import { Wallet, LogOut, ChevronDown, Copy, CheckCircle2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useState } from 'react'
import { toast } from 'sonner'

export function WalletButton() {
  const [copied, setCopied] = useState(false)

  // Format address for display
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  // Copy address to clipboard with feedback
  const copyAddress = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      toast.success('Address copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch (_err) {
      toast.error('Failed to copy address')
    }
  }

  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted
        const connected = ready && account && chain

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              style: {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <Button
                    onClick={openConnectModal}
                    size="sm"
                    className="rounded-lg bg-primary hover:bg-primary/90 gap-2"
                  >
                    <Wallet className="w-4 h-4" />
                    Connect Wallet
                  </Button>
                )
              }

              if (chain.unsupported) {
                return (
                  <Button
                    onClick={openChainModal}
                    size="sm"
                    variant="destructive"
                    className="gap-2"
                  >
                    Wrong network
                  </Button>
                )
              }

              return (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 bg-primary/5 hover:bg-primary/10 border-primary/20"
                      size="sm"
                    >
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <Wallet className="w-4 h-4" />
                      <span className="hidden sm:inline font-medium">
                        {account.displayName || formatAddress(account.address)}
                      </span>
                      <ChevronDown className="w-4 h-4 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64">
                    <div className="px-3 py-2 mb-1">
                      <p className="text-xs text-muted-foreground mb-1">
                        Connected Wallet
                      </p>
                      <p className="font-mono text-sm font-medium">
                        {formatAddress(account.address)}
                      </p>
                      {account.displayBalance && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {account.displayBalance}
                        </p>
                      )}
                    </div>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={() => copyAddress(account.address)}
                      className="gap-2"
                    >
                      {copied ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={openChainModal}
                      className="gap-2"
                    >
                      <div className="w-4 h-4 flex items-center justify-center">
                        {chain.hasIcon && chain.iconUrl && (
                          <img
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            className="w-4 h-4 rounded-full"
                          />
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span>Network</span>
                        <span className="text-xs text-muted-foreground">
                          {chain.name}
                        </span>
                      </div>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={openAccountModal}
                      className="text-destructive focus:text-destructive gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Disconnect
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )
            })()}
          </div>
        )
      }}
    </ConnectButton.Custom>
  )
}
