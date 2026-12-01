' Autostart (Windows-Anmeldung): Spiel-Server (localhost:8765, .claude\serve.ps1) und Tablet-Sync (Port 8766, bin\SyncServer.java)
' unsichtbar im Hintergrund starten. Verknuepfung dazu im Autostart-Ordner (shell:startup) "WoW TCG Server + Tablet-Sync.lnk".
' Laeuft ein Port schon, beendet sich der zweite Start von selbst (Port belegt).
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
sh.CurrentDirectory = root

sh.Run "powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & root & "\.claude\serve.ps1"" -Port 8765", 0, False

java = ""
If fso.FolderExists("G:\downloads\android-build\jdk") Then
    For Each d In fso.GetFolder("G:\downloads\android-build\jdk").SubFolders
        If fso.FileExists(d.Path & "\bin\javaw.exe") Then java = d.Path & "\bin\javaw.exe"
    Next
End If
If java <> "" Then sh.Run """" & java & """ """ & root & "\bin\SyncServer.java"" """ & root & """ 8766", 0, False
