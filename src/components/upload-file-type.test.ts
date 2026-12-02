import { describe, expect, it } from 'vitest'
import { isAcceptedFile, isPdfFile } from './upload-file-type'

describe('isAcceptedFile', () => {
  it.each([
    [{ type: 'image/png', name: 'a.png' }, true],
    [{ type: 'image/jpeg', name: 'a.jpg' }, true],
    [{ type: 'application/pdf', name: 'a.pdf' }, true],
    [{ type: 'image/gif', name: 'a.gif' }, false],
    [{ type: 'image/gif', name: 'a.png' }, false], // a real type wins over the extension
    [{ type: '', name: 'scan.JPG' }, true], // empty type -> extension
    [{ type: '', name: 'Doc.PDF' }, true],
    [{ type: '', name: 'run.exe' }, false],
    [{ type: '', name: 'noext' }, false],
  ])('%j -> %s', (file, expected) => expect(isAcceptedFile(file)).toBe(expected))
})

describe('isPdfFile', () => {
  it.each([
    [{ type: 'application/pdf', name: 'a' }, true],
    [{ type: 'image/png', name: 'a.pdf' }, false],
    [{ type: '', name: 'a.PDF' }, true],
    [{ type: '', name: 'a.png' }, false],
  ])('%j -> %s', (file, expected) => expect(isPdfFile(file)).toBe(expected))
})
