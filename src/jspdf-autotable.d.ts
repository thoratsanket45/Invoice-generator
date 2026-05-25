import 'jspdf'

declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: { finalY: number }
  }
}

declare module 'jspdf-autotable' {
  interface UserOptions {
    // autotable options
  }
}
