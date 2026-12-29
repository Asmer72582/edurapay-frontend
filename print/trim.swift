// Marks where the paper is cut in the print shop files, and counts the pages.
import PDFKit
let a = CommandLine.arguments, mm = 72.0 / 25.4
for name in a.dropFirst(2) {
  let u = URL(fileURLWithPath: "\(a[1])/\(name)-print-shop.pdf"), d = PDFDocument(url: u)!
  let p = d.page(at: 0)!, m = p.bounds(for: .mediaBox); p.setBounds(m, for: .bleedBox); p.setBounds(m.insetBy(dx: 3 * mm, dy: 3 * mm), for: .trimBox); d.write(to: u)
  print(name, PDFDocument(url: URL(fileURLWithPath: "\(a[1])/\(name).pdf"))!.pageCount, "page,", d.pageCount, "in the print shop file")
}
