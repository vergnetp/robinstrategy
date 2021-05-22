export const formatAmount=a=>{
    return new Intl.NumberFormat('en-IN', { maximumSignificantDigits: 3 }).format(a)
}