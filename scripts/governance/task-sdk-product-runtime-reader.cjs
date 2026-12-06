'use strict'

let boundReader

exports.bindReader = function bindReader(reader) {
  if (boundReader) throw new Error('TASK_SDK_RUNTIME_READER_ALREADY_BOUND')
  boundReader = Object.freeze(reader)
  exports.CURRENT_SDK_SOURCE_RECORD = reader.CURRENT_SDK_SOURCE_RECORD
  Object.freeze(module.exports)
}

exports.sdkSourceContext = (...args) => boundReader.sdkSourceContext(...args)
exports.currentSdkSourceContext = () => boundReader.currentSdkSourceContext()

exports.sdkSourcePathAbsent = (...args) => boundReader.sdkSourcePathAbsent(...args)
exports.sourceDigestPaths = (...args) => boundReader.sourceDigestPaths(...args)
