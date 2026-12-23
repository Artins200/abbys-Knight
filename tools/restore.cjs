(function restoreLegacy(){

    "use strict";

    const fs=require("node:fs");
    const path=require("node:path");

    const root=path.resolve(
        __dirname,".."
    );

    const original=path.join(
        root,
        "backups",
        "before-reborn",
        "package.json"
    );

    const current=path.join(
        root,
        "package.json"
    );

    if(!fs.existsSync(original)){
        throw new Error(
            "Backup package.json missing."
        );
    }

    const oldPackage=JSON.parse(
        fs.readFileSync(
            original,"utf8"
        )
    );

    const currentPackage=JSON.parse(
        fs.readFileSync(
            current,"utf8"
        )
    );

    currentPackage.scripts=
        oldPackage.scripts;

    currentPackage.version=
        oldPackage.version;

    currentPackage.description=
        oldPackage.description;

    fs.writeFileSync(
        current,

        JSON.stringify(
            currentPackage,null,2
        )+"\n",

        "utf8"
    );

    console.log(
        "Legacy launch commands restored."
    );

    console.log(
        "Original game sources were not deleted."
    );

    console.log(
        "Run npm start to rebuild the legacy version."
    );
})();
