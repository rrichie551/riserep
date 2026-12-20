Pod::Spec.new do |s|
  s.name           = 'WakeAlarm'
  s.version        = '1.0.0'
  s.summary        = 'RiseRep native alarms (AlarmKit)'
  s.description    = 'Schedules system alarms with AlarmKit on iOS 26+'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = {
    :ios => '16.4'
  }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.weak_frameworks = ['AlarmKit']

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
