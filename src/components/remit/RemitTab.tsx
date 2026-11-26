import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BalanceCard } from '@/components/BalanceCard'
import { Stepper } from '@/components/Stepper'
import { RecipientStep } from '@/components/RecipientStep'
import { AmountStep } from '@/components/AmountStep'
import { ReviewStep } from '@/components/ReviewStep'
import { Confirmation } from '@/components/Confirmation'
import { NetworkBadge } from '@/components/shared/NetworkBadge'
import { TARGET_CHAIN } from '@/config/remittance'
import { DEFAULT_COUNTRY } from '@/config/countries'
import type { RecipientDetails, SubmittedPayment } from '@/types'

const EMPTY: RecipientDetails = {
  country: DEFAULT_COUNTRY,
  method: 'bank',
  bankName: '',
  accountNumber: '',
  accountName: '',
  amount: '',
}

/** The existing remittance flow (recipient, amount, review, confirmation), unchanged. */
export function RemitTab() {
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState<RecipientDetails>(EMPTY)
  const [payment, setPayment] = useState<SubmittedPayment | null>(null)

  const reset = () => {
    setPayment(null)
    setDetails(EMPTY)
    setStep(0)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs" style={{ color: 'var(--muted)' }}>
          Send USDC to Nigeria, Ghana or South Africa
        </span>
        <NetworkBadge name={TARGET_CHAIN.name.replace(/ Testnet$/, '')} testnet />
      </div>

      {payment ? (
        <Confirmation payment={payment} onReset={reset} />
      ) : (
        <>
          <BalanceCard />
          <section className="glass-card rounded-3xl p-5">
            <Stepper step={step} onGo={setStep} />
            <div className="mt-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                >
                  {step === 0 && (
                    <RecipientStep
                      values={details}
                      onChange={(v) => setDetails((d) => ({ ...d, ...v }))}
                      onNext={() => setStep(1)}
                    />
                  )}
                  {step === 1 && (
                    <AmountStep
                      country={details.country}
                      amount={details.amount}
                      onChange={(amount) => setDetails((d) => ({ ...d, amount }))}
                      onBack={() => setStep(0)}
                      onNext={() => setStep(2)}
                    />
                  )}
                  {step === 2 && (
                    <ReviewStep
                      details={details}
                      onEdit={setStep}
                      onBack={() => setStep(1)}
                      onSubmitted={setPayment}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
