import chalk from "chalk";
import { taskManager } from "../manager/tasks.js";
import { isCancel, log, select } from "@clack/prompts"
import { listTasksMenu } from "./list.js";

export async function updateTaskMenu(taskName) {

    const task = taskManager.tasks.get(taskName);
    const formatedDate = new Date().toLocaleString();
    const status = taskManager.colorStatus(task.status);

    log.info([
        `Tarefa: ${task.name}`,
        `Status: ${status}`,
        `Criada em: ${chalk.bgGrey(formatedDate)}`
    ].join("\n"))


    const selected = await select({
        message: "Selecione o que deseja fazer",
        options: [
            { lebel: "Alterar nome", value: "name" },
            { lebel: "Alterar status", value: "status" },
            { lebel: "Deletar", value: "delete" },
            { lebel: "Voltar", value: "back  " },
        ]
    })


    if (isCancel(selected)) {
        listTasksMenu();
        return;
    }

    switch (selected) {
        case "delete": {
            taskManager.tasks.delete(taskName);
            taskManager.save();
        }

        case "back ": {
            listTasksMenu();
            return;
        }

        case "name": {
            const oldTaskName = task.name;
            const newTaskName = await text({
                message: "Digite o novo nome da tarefa",
                validate(input) {

                    if (taskManager.tasks.has(input)) {
                        return "Já existe uma tarefa com esse nome"
                    };
                }
            });

            if (isCancel(newTaskName)) {
                updateTaskMenu(oldTaskName);
                return;
            };

            taskManager.tasks.delete(oldTaskName);
            const updateTaskMenu = { ...task, name: newTaskName };
            taskManager.tasks.set(newTaskName, updateTaskMenu);
            taskManager.save();
            updateTaskMenu(newTaskName);
            return;
        }

        case "status": {
            const taskStatus = [
                "em andamento",
                "concluída",
                "cancelada"
            ]

            const options = taskStatus
                .filter(status => status !== task.status)
                .map(status => ({ label: status, value: status }));


            const status = await select({
                message: "selecione o novo status da tarefa",
                options
            })

            if (isCancel(status)) {
                updateTaskMenu(taskName);
                return;
            }

            taskManager.tasks.set(taskName, { ...task, status });
            taskManager.save();
            updateTaskMenu(taskName);
            return;
        }

    }
}